from django.contrib.auth import authenticate, login, logout
from django.db import IntegrityError
from django.http import HttpResponse, HttpResponseRedirect
from django.shortcuts import render
from django.urls import reverse
from django.http import JsonResponse
from django.core.paginator import Paginator
import json
from django.contrib.auth.decorators import login_required

from .models import User, Post



def index(request):
    # Authenticated users view their inbox
    if request.user.is_authenticated:
        posts = Post.objects.all().order_by("-timestamp")
        allPosts = []
        for post in posts:
            allPosts.append([post, post.likes.all().count()])

        paginator = Paginator(allPosts, 10)
        page_number = request.GET.get('page')
        page_obj = paginator.get_page(page_number)

        return render(request, "network/index.html", {
            "userID": request.user.id,
            "followingPage": False,
            "page_obj": page_obj,
            "pages": list(range(1, min(page_obj.paginator.num_pages, 15) + 1)),
        
        })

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


@login_required
def posts(request, userID):
    if int(userID) == -1:
        posts = Post.objects.all().order_by("-timestamp")
    else:
        posts = Post.objects.filter(username=int(userID)).order_by("-timestamp")
    
    allPosts = []
    for post in posts:
        allPosts.append([post, post.likes.all().count()])

    paginator = Paginator(allPosts, 10)    
    page_number = request.GET.get('page')
    page_obj = paginator.get_page(page_number)
    return render(request, 'network/index.html', {
        "userID": request.user.id,
        "followingPage": False,
        "page_obj": page_obj,
        "pages": list(range(1, min(page_obj.paginator.num_pages, 15) + 1)),
    })


@login_required
def addPost(request):
    
    if request.method == "POST":
        content = request.POST.get('content')
        if content == "":
            return HttpResponseRedirect(reverse('index'))
        username = User.objects.get(pk=request.user.pk)
        
        addPost = Post(username=username, content=content)
        addPost.save()
        return posts(request, '-1')
    else:
        return HttpResponseRedirect(reverse('index'))
    

@login_required
def profile(request, userID):
    posts = Post.objects.all().filter(username=userID).order_by("-timestamp")
    
    followedUserID = int(userID)
    followStatus = True
    followedUser = User.objects.get(pk=followedUserID)
    user = User.objects.get(pk=request.user.id)
    requestUserID = request.user.id
    followedUser.save()    
    user.save()
    
    if followedUser.userFollowed.filter(pk=user.id).exists():
        followStatus = True
    else:
        followStatus = False
    
    following = followedUser.follow.all().count()
    followers = followedUser.userFollowed.all().count()

    profile_posts = []
    for post in posts:
        profile_posts.append([post, post.likes.all().count()])
    paginator = Paginator(profile_posts, 10)
    page_number = request.GET.get('page')
    page_obj = paginator.get_page(page_number)

    return render(request, "network/profile.html", {        
        "requestUserID": str(requestUserID),
        "userID": userID,
        "username": followedUser,
        "followStatus": followStatus,
        "following": following,
        "followers": followers,
        "page_obj": page_obj,
        "pages": list(range(1, min(page_obj.paginator.num_pages, 15) + 1)),
    })


@login_required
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


@login_required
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


@login_required
def unfollow(request, userID):
    followedUserID = int(userID)
    followedUser = User.objects.get(pk=followedUserID)
    followedUser.save()
    user = User.objects.get(pk=request.user.id)
    user.save()
    if request.user.id != followedUserID:
        user.follow.remove(followedUser)
        user.save()    
    following = followedUser.follow.all().count()
    followers = followedUser.userFollowed.all().count()
    return JsonResponse({"following": following, "followers": followers}, safe=False)


@login_required
def followedPosts(request):
    user_self = User.objects.get(pk=request.user.id)
    
    following = user_self.follow.all()
    posts = Post.objects.filter(username__in=following).order_by("-timestamp")
    allPosts = []
    for post in posts:
        allPosts.append([post, post.likes.all().count()])

    paginator = Paginator(allPosts, 10)
    page_number = request.GET.get('page')
    page_obj = paginator.get_page(page_number)
    return render(request, "network/index.html", {
        "userID": request.user.id,
        "followingPage": True,
        "page_obj": page_obj,
        "pages": list(range(1, min(page_obj.paginator.num_pages, 15) + 1)),
    })


@login_required
def editPost(request):
    if request.method != 'POST':
        return JsonResponse({"Error:": "Post request required"}, status=400)
    data = json.loads(request.body)
    postID = data.get("postID")
    content = data.get("content")
    post = Post.objects.get(pk=postID)
    post.content = content
    post.save()
    return JsonResponse({"result": content}, safe=False)


@login_required
def likeUnlike(request, postID):
    user = User.objects.get(pk=request.user.id)
    post = Post.objects.get(pk=postID)
    user.save()
    post.save()

    #post.likesUserSet.add(user)
    if user.likesUserSet.filter(pk=postID).exists():
        post.likes.remove(user)
    else:
        post.likes.add(user)
    user.save()
    post.save()
    return JsonResponse({"hearts": post.likes.all().count()}, safe=False)
        


