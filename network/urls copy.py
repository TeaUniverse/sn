
from django.urls import path

from . import views

urlpatterns = [
    path("", views.index, name="index"),
    path("login", views.login_view, name="login"),
    path("logout", views.logout_view, name="logout"),
    path("register", views.register, name="register"),
    
    path("posts/<str:userID>", views.posts, name="posts"),
    path("addPost", views.addPost, name="addPost"),
    path("profile/<int:userID>", views.profile, name="profile"),
    path("follow/<str:userID>", views.follow, name="follow"),
    path("followSta/<str:userID>", views.followSta, name="followSta"),
    path("followedPosts", views.followedPosts, name="followedPosts"),

]
