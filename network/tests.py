import time
from django.test import TestCase, Client, LiveServerTestCase
from network.models import User, Post
import random
import os
import pathlib
import unittest

from selenium import webdriver
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.common.by import By
from webdriver_manager.chrome import ChromeDriverManager


#driver = webdriver.Chrome()
# Create your tests here.


class LoginTest(LiveServerTestCase):
    
    def testLogin(self):
        driver = webdriver.Chrome(ChromeDriverManager().install())
        driver.get('http://127.0.0.1:8000/login')
        print(f'driver title: {driver.title}')
        time.sleep(3)


        user_name = driver.find_element('name', 'username')
        user_password = driver.find_element('name', 'password')
        submit_button = driver.find_element(By.CSS_SELECTOR, "[value='Login']")
        time.sleep(3)

        user_name.send_keys('Ryan')
        user_password.send_keys('123')

        #submit.send_keys(Keys.RETURN)
        submit_button.click()
        assert 'Ryan' in driver.page_source

        return driver

    
    def testNewPost(self):
        driver = self.testLogin()

        time.sleep(3)
        postID = 140
        new_post = driver.find_element('id', 'content')
        new_post.send_keys('Hi Five')
        submit1 = driver.find_element('id', 'submit1')
        submit1.send_keys(Keys.RETURN)
        #print(new_post.value_of_css_property)
        displayed = driver.find_element(\
            By.CSS_SELECTOR, f"[data-postContent='{postID}']")

        time.sleep(3)

        assert displayed.text == 'Hi'
    
    
    def testProfile(self):
        driver = self.testLogin()
        id_list = [3,5,6,7,9]
        random_userID = random.choice(id_list)
        if random_userID == 3:
            username = "john"
        elif random_userID == 5:
            username = "Maria"
        elif random_userID == 6:
            username = "David"
        elif random_userID == 7:
            username = "Ryan"
        elif random_userID == 9:
            username = "Ted"

        random_userID = 6
        username = "David"
        if driver.find_element(By.CSS_SELECTOR, f"[data-profileID='{random_userID}']").is_displayed():
            submit2 = driver.find_element(\
                By.CSS_SELECTOR, f"[data-profileID='{random_userID}']")
            time.sleep(3)
            submit2.send_keys(Keys.RETURN)
            time.sleep(3)
            name = driver.find_element('id', 'name').text
            time.sleep(3)
            TestCase.assertEqual(self, name.strip(), username)
        return driver
    

    def testFollowButton(self):
        driver = self.testLogin()
        max_userID = 5
        print(max_userID)
        id_list = [3, 5, 6, 7, 9]
        random_userID = random.choice(id_list)
        if random_userID == 3:
            username = "john"
        elif random_userID == 5:
            username = "Maria"
        elif random_userID == 6:
            username = "David"
        elif random_userID == 7:
            username = "Ryan"
        elif random_userID == 9:
            username = "Ted"       

        random_userID = 6
        username = "David"
        time.sleep(3)
        if driver.find_element(By.CSS_SELECTOR, f"[data-profileID='{random_userID}']").is_displayed():
            submit2 = driver.find_element(\
                By.CSS_SELECTOR, f"[data-profileID='{random_userID}']")
            time.sleep(3)
            submit2.click()
            #submit2.send_keys(Keys.RETURN)
            time.sleep(3)
            name = driver.find_element('id', 'name').text
            TestCase.assertEqual(self, name.strip(), username)

            time.sleep(3)

            if driver.find_element('id', 'followOrUnfollow').is_displayed():
                button = driver.find_element('id', 'followOrUnfollow')
                if button.text == "Follow":
                    followers = driver.find_element('id', 'followers')
                    followers1 = int(followers.text)
                    button.send_keys(Keys.RETURN)
                    time.sleep(3)
                    TestCase.assertEqual(self, button.text, 'Following')
                    followers2 = int(followers.text)
                    time.sleep(3)
                    TestCase.assertEqual(self, followers2 - followers1, 1)
                else:
                    followers = driver.find_element('id', 'followers')
                    followers1 = int(followers.text)
                    button.send_keys(Keys.RETURN)
                    time.sleep(3)
                    TestCase.assertEqual(self, button.text, 'Follow')
                    followers2 = int(followers.text)
                    time.sleep(3)
                    TestCase.assertEqual(self, followers1 - followers2, 1)

    def testEditHeart(self):
        driver = self.testLogin()

        # Test edit
        postID = 140
        editButton = driver.find_element(\
            By.CSS_SELECTOR, f"[data-edit='{postID}']")
        editButton.click()
        editText = driver.find_element('id', 'editText')
        comparedText = editText
        if editText.text == 'Hi':
            editText.clear()
            editText.send_keys('Ok!')
        elif editText.text == 'Ok!':
            editText.clear()
            editText.send_keys('Hi')
        submit_button2 = driver.find_element('id', 'submit2')
        submit_button2.click()
        text1 = driver.find_element(\
            By.CSS_SELECTOR, f"[data-postContent='{postID}']").text
        print(f'text1: {text1}')
        print(f'editText.text: {editText.text}')
        if comparedText == 'Hi':
            assert text1 == 'Ok!'
        elif comparedText == 'Ok!':
            assert text1 == 'Hi'

        # Test heart
        likes1 = driver.find_element(\
            By.CSS_SELECTOR, f"[data-likes='{postID}']").text
        heart_button = driver.find_element(\
            By.CSS_SELECTOR, f"[data-heart='{postID}']")
        heart_button.click()
        time.sleep(5)
        likes2 = driver.find_element(\
            By.CSS_SELECTOR, f"[data-likes='{postID}']").text
        if int(likes1) > int(likes2):
            assert int(likes1) == int(likes2) + 1
        elif int(likes1) < int(likes2):
            assert int(likes1) + 1 == int(likes2)
        else:
            TestCase.assertFalse(self, int(likes1) == int(likes2))

    def testNewPost(self):
        driver = self.testLogin()
        latestPost1 = driver.find_element(\
            'id', 'postContent').get_attribute('data-postContent')
        content = driver.find_element('id', 'content')
        content.send_keys('Hi')
        time.sleep(3)
        submit_button = driver.find_element('id', 'submit1')
        submit_button.click()
        time.sleep(3)
        latestPost2 = driver.find_element(\
            'id', 'postContent').get_attribute('data-postContent')
        TestCase.assertTrue(self, int(latestPost1) + 1 == int(latestPost2))


class PostTestCase(TestCase):

    def setUp(self):
        ryan = User.objects.create(username="Ryan", email="ryan@ryan.com", password="123")
        fred = User.objects.create(\
            username="Fred", email="fred@fred.com", password="123")
        henry = User.objects.create(username="Henry", email="henry@henry.com", password="123")
        mary = User.objects.create(\
            username="Mary", email="mary@mary.com", password="123")
        Post.objects.create(username=ryan, content="hi1")
        Post.objects.create(username=fred, content="hi2")
        Post.objects.create(username=henry, content="hi3")
        Post.objects.create(username=mary, content="hi4")
        Post.objects.create(username=mary, content="hi5")

    def test_post_count(self):
        user1 = User.objects.get(pk=4)
        p1 = Post.objects.filter(username=user1).count()
        self.assertEqual(p1, 2)
    
    def test_post_content(self):
        p1 = Post.objects.get(pk=1)
        self.assertEqual(p1.content, "hi1")

    def test_post_author(self):
        user1 = User.objects.get(pk=2)
        p1 = Post.objects.get(pk=2)
        self.assertTrue(p1.username == user1)

    def test_follow_count(self):
        user1 = User.objects.get(pk=1)
        user2 = User.objects.get(pk=2)
        user3 = User.objects.get(pk=3)
        user3.follow.add(user1)
        user3.follow.add(user2)
        self.assertEqual(user3.follow.count(), 2)

    def test_followed_count(self):
        user1 = User.objects.get(pk=1)
        user2 = User.objects.get(pk=2)
        user3 = User.objects.get(pk=3)
        user3.follow.add(user1)
        user2.follow.add(user1)
        self.assertEqual(user1.userFollowed.count(), 2)
    
    def test_follow_unfollow(self):
        user1 = User.objects.get(pk=1)
        user2 = User.objects.get(pk=2)
        user1.follow.add(user2)
        self.assertTrue(user1.follow.count() == 1)
        user1.follow.remove(user2)
        self.assertTrue(user1.follow.count() == 0)

    def test_login(self):
        ryan = User.objects.get(pk=1)
        c = Client()
        response = c.post(\
            '/login', {'username': ryan.username, 'password': '123'})
        self.assertEqual(response.status_code, 200)
    
    
    def test_index(self):
        ryan = Post.objects.get(pk=1)
        c = Client()
        c.login(username=ryan.username, password='123')
        response = c.get('/', follow=True)
        #print(response.context)
        self.assertEqual(response.status_code, 200)

    
    def test_addPost(self):
        ryan = User.objects.get(pk=1)
        c = Client()
        c.login(username=ryan.username, password='123')
        response = c.post(\
            '/', {'username': ryan.username, 'content': 'Hi'}, follow=True)
        #print(f'response.context: {response.context}')
        print(f'response.content: {response.content}')
        self.assertEqual(response.status_code, 200)
        
        

