from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    follow = models.ManyToManyField('User', related_name="userFollowed")
    # likes should be in User. See Django documentation.
    #likes = models.ForeignKey('Post', on_delete=models.CASCADE, blank=True, null=True, related_name="likesUserSet")
    

class Post(models.Model):
    username = models.ForeignKey(User, on_delete=models.CASCADE, related_name="postingUser")
    content = models.TextField(blank=True, max_length=200)
    timestamp = models.DateTimeField(auto_now_add=True)
    likes = models.ManyToManyField(\
        'User', related_name="likesUserSet")
    
    
    def serialize(self):
        return {
            "userID": self.username.id,
            "username": self.username.username,
            "content": self.content,
            "timestamp": self.timestamp.strftime("%b %d %Y, %I:%M %p"),
            "likes": self.likes.count(),
        }
    




    