from django.contrib.auth import authenticate, login, logout
from django.db import IntegrityError
from django.http import HttpResponse, HttpResponseRedirect
from django.shortcuts import render
from django.urls import reverse
from django.http import JsonResponse
from django.core.paginator import Paginator
import json

from .models import User, Post


def index(request):
    # Authenticated users view their inbox
    if request.user.is_authenticated:
        allPosts = Post.objects.all().order_by("-timestamp")
        return render(request, "network/index.html")
        #return render(request, "network/index.html", {
            #"posts": allPosts,
        #})

    # Everyone else is prompted to sign in
    else:
        return HttpResponseRedirect(reverse("login"))
        

def login_view(request):
    if request.method == "POST":

        # Attempt to sign user in
        username = request.POST["username"]
        password = request.POST["password"]
        user = authenticate(request, username=username, password=password)

        # Check if authentication successful
        if user is not None:
            login(request, user)
            return HttpResponseRedirect(reverse("index"))
        else:
            return render(request, "network/login.html", {
                "message": "Invalid username and/or password."
            })
    else:
        return render(request, "network/login.html")


def logout_view(request):
    logout(request)
    return HttpResponseRedirect(reverse("index"))


def register(request):
    if request.method == "POST":
        username = request.POST["username"]
        email = request.POST["email"]

        # Ensure password matches confirmation
        password = request.POST["password"]
        confirmation = request.POST["confirmation"]
        if password != confirmation:
            return render(request, "network/register.html", {
                "message": "Passwords must match."
            })

        # Attempt to create new user
        try:
            user = User.objects.create_user(username, email, password)
            user.save()
        except IntegrityError:
            return render(request, "network/register.html", {
                "message": "Username already taken."
            })
        login(request, user)
        return HttpResponseRedirect(reverse("index"))
    else:
        return render(request, "network/register.html")


def posts(request, userID):
    if int(userID) == -1:
        allPosts = Post.objects.all().order_by("-timestamp")
    else:
        allPosts = Post.objects.filter(username=int(userID)).order_by("-timestamp")
    
    posts = []
    for post in allPosts:
        posts.append(post.serialize())
        posts[len(posts)-1]['userID_self'] = request.user.id

    #posts = [post.serialize() for post in allPosts]
    #posts[0]['userID_self'] = request.user.id
    return JsonResponse(posts, safe=False)


def addPost(request):
    if request.method != "POST":
        return JsonResponse({"error": "POST request required."}, status=400)
    
    data = json.loads(request.body)
    content = data.get("content", "")
    if content == "":
        return JsonResponse({
            "error": "Require text content."
        }, status=400)
    username = User.objects.get(pk=request.user.pk)
    likes = 0
    addPost = Post(username=username, content=content,likes=likes)
    addPost.save()
    return JsonResponse({"message": "Post successfully"}, status=201)
        

def profile(request, userID):
    profile_posts = Post.objects.all().filter(username=userID).order_by("-timestamp")
    user = User.objects.get(pk=userID)
    return render(request, "network/index.html", {
        "profile_posts": profile_posts,
        "userID": userID,
        "username": user.username,
    })


def followSta(request, userID):
    followedUserID = int(userID)
    followStatus = True
    followedUser = User.objects.get(pk=followedUserID)
    user = User.objects.get(pk=request.user.id)
    followedUser.save()    
    user.save()
    
    if followedUser.userFollowed.filter(pk=user.id).exists():
        followStatus = True
    else:
        followStatus = False
    
    following = followedUser.follow.all().count()
    followers = followedUser.userFollowed.all().count()
    return JsonResponse({"followStatus": followStatus, "following": following, "followers": followers}, safe=False)


def follow(request, userID):
    followedUserID = int(userID)
    followedUser = User.objects.get(pk=followedUserID) 
    followedUser.save()   
    user = User.objects.get(pk=request.user.id)
    user.save()
    if request.user.id != followedUserID:
        user.follow.add(followedUser)
    user.save()
    following = followedUser.follow.all().count()
    followers = followedUser.userFollowed.all().count()
    return JsonResponse({"following": following, "followers": followers}, safe=False)


def followedPosts(request):
    user_self = User.objects.get(pk=request.user.id)
    p = []
    following = user_self.follow.all()
    for user in following:
        allPosts = Post.objects.filter(\
            username=int(user.id)).order_by("-timestamp")
        for post in allPosts:
            p.append(post.serialize())
            p[len(p)-1]['userID_self'] = request.user.id
        #posts = [post.serialize() for post in allPosts]
        #p.append(posts)
    
    return JsonResponse(p, safe=False)


