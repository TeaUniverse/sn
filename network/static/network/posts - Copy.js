document.addEventListener('DOMContentLoaded', function() {
    
    if (document.getElementById('#followOrUnfollow')) {
        let userID = document.querySelector('#followOrUnfollow').value;
        console.log(userID);
        followStatus(userID);
        followUnfollow();
    }    

    let postArray1 = Array.from(document.querySelectorAll(`[id*="edit1-"]`));
    console.log(postArray1);
    for (let i = 0; i < postArray1.length; i++) {
        let editID1 = postArray1[i].getAttribute('id');
        let postID1 = editID1.substring(6);
        editPost(postID1, 1);
    }

    let postArray2 = Array.from(document.querySelectorAll(`[id*="edit2-"]`));
    console.log(postArray2);
    for (let i = 0; i < postArray2.length; i++) {
        let editID2 = postArray2[i].getAttribute('id');
        let postID2 = editID2.substring(6);
        editPost(postID2, 2);
    }
    
    let postArray3 = Array.from(document.querySelectorAll(`[id*="heart-"]`));
    for (let i = 0; i < postArray3.length; i++) {
        let likesID = postArray3[i].getAttribute('id');
        let heartID = likesID.substring(6);        
        let heart = document.getElementById(`heart-${heartID}`);
        postID = parseInt(heart.value);
        likeUnlike(postID);        
    }   
})


function likeUnlike(postID) {   
    document.getElementById(`heart-${postID}`).addEventListener('click', () => {
        //console.log(postID);
        fetch(`/likeUnlike/${postID}`)
        .then(response => response.json())
        .then(result => {
            //console.log(result);
            document.querySelector(`#likes-${postID}`).innerHTML = result['hearts'];
        })
    })
}


function editPost(postID, number) {
    document.querySelector(`#edit${number}-${postID}`).addEventListener('click', () => {
        let element = document.createElement('div');
        let postContent = document.querySelector(`#postContent${number}-${postID}`).innerHTML;
        element.innerHTML = `
        <textarea id="editText" maxlength="200" rows="3" cols="50" required>${postContent}</textarea>
        <input id="submit2" type="submit" class="btn btn-primary inline" value="Submit">
        `
        document.querySelector(`#edit${number}-${postID}`).style.display = 'none';
        document.querySelector(`#textArea${number}-${postID}`).append(element);
        document.querySelector(`#submit2`).addEventListener('click', () => {

            const content = document.querySelector('#editText').value;
            const csrftoken = document.querySelector('[name=csrfmiddlewaretoken]').value;
            const postID1 = document.querySelector(`#edit${number}-${postID}`).value;
            fetch(`/editPost`, {
                method: "POST",
                body: JSON.stringify({
                    postID: postID1,
                    content: content,
                }),
                credentials: "same-origin",
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json; charset=UTF-8',
                    "X-CSRFToken": csrftoken,
                },
            })
                .then(response => response.json())
                .then(result => {
                    console.log(result);
                    document.querySelector(`#postContent${number}-${postID}`).innerHTML = result['result'];
                    document.querySelector(`#textArea${number}-${postID}`).innerHTML = '';
                    document.querySelector(`#edit${number}-${postID}`).style.display = 'block';
                });
        })

    });

}


function followUnfollow() {
    let followOrUnfollow = document.querySelector('#followOrUnfollow');
    
    followOrUnfollow.addEventListener('mouseover', () => {
        if (followOrUnfollow.innerHTML === 'Following') {
            followOrUnfollow.innerHTML = 'Unfollow';
        }
    });
    followOrUnfollow.addEventListener('mouseleave', () => {
        if (followOrUnfollow.innerHTML === 'Unfollow') {
            followOrUnfollow.innerHTML = 'Following';
        }
    });
    followOrUnfollow.addEventListener('click', () => {
        userID = document.querySelector('#followOrUnfollow').value;
        if (followOrUnfollow.innerHTML === 'Follow') {
            followOrUnfollow.innerHTML = 'Following';            
            follow(userID);
        }
        else if (followOrUnfollow.innerHTML === 'Unfollow') {
            followOrUnfollow.innerHTML = 'Follow';
            unfollow(userID);
        }
        else if (followOrUnfollow.innerHTML === 'Following') {
            followOrUnfollow.innerHTML = 'Follow';
            unfollow(userID);
        }
    });
}

function follow(userID) {
    fetch(`/follow/${userID}`)
        .then(response => response.json())
        .then(result => {
            console.log(result);
            document.querySelector('#following').innerHTML = result['following'];
            document.querySelector('#followers').innerHTML = result['followers'];
        });
}

function unfollow(userID) {
    fetch(`/unfollow/${userID}`)
        .then(response => response.json())
        .then(result => {
            console.log(result);
            document.querySelector('#following').innerHTML = result['following'];
            document.querySelector('#followers').innerHTML = result['followers'];
        });
}

function followStatus(userID) {
    fetch(`/followSta/${userID}`)
        .then(response => response.json())
        .then(result => {
            console.log(result);
            document.querySelector('#following').innerHTML = result['following'];
            document.querySelector('#followers').innerHTML = result['followers'];
            if (result['followStatus']) {
                document.querySelector('#followOrUnfollow').innerHTML = "Following";
            }
            else {
                document.querySelector('#followOrUnfollow').innerHTML = "Follow";
            }
        });
}

function getFollowedPosts() {
    if (document.querySelector('#posts_view') !== null) {
        document.querySelector('#posts_view').style.display = 'block';
        document.querySelector('#posts_view').innerHTML = '';
        document.querySelector('#addPost').style.display = 'none';
    }
    else if (document.querySelector('#posts_view2') !== null) {
        document.querySelector('#profile-card').style.display = 'none';
        document.querySelector('#posts_view2').style.display = 'block';
        document.querySelector('#posts_view2').innerHTML = '';
    }
    

    fetch('/followedPosts')
    .then(response => response.json())
    .then(posts => {
        console.log(posts);
        for (var i = 0; i < posts.length; i++) {
            //for (var j = 0; j < posts[i].length; j++) {
                //let post = posts[i][j];
            let post = posts[i];
            let card = document.createElement('div');
            let userID = post['userID']
            card.innerHTML =
                `<div class="card ml-3 mr-3">
                    <div class="card-body">
                        <div style="font-weight:bold">
                            <a href="{% url 'profile' ${userID} %}" id="profile-${i}">
                                ${post['username']}
                            </a>
                        </div>
                        <div>
                            ${post['content']}
                        </div>
                    <div style="font-weight:lighter">
                        ${post['timestamp']}
                    </div>
                    <div><i class="fa fa-heart" style="font-size:18px;color:red"></i> ${post['likes']}</div>
                    </div>
                </div>`;
            if (document.querySelector('#posts_view') !== null) {
                document.querySelector('#posts_view').append(card);
                let id = "#profile" + i.toString();
                if (document.querySelector(id) !== null) {
                    document.querySelector(id).addEventListener('click', () => {
                        document.querySelector('#posts_view').innerHTML = '';

                        load_posts_view(post['userID']);
                    });
                }
                
            }
            else if (document.querySelector('#posts_view2') !== null) {
                document.querySelector('#posts_view2').append(card);
                let id = "#profile" + i.toString();
                if (document.querySelector(id) !== null) {
                    document.querySelector(id).addEventListener('click', () => {
                        document.querySelector('#posts_view2').innerHTML = '';

                        load_posts_view(post['userID']);
                    });
                }
                
            }
            
            //}       
        }
            
    });    
}


function load_posts_view(posts_view) {
    //document.querySelector('#posts_view').innerHTML = '';

    if (posts_view === -1) {  
        // Display posts_view
        document.querySelector('#addPost').style.display = 'block';
        document.querySelector('#posts_view').style.display = 'block';
        
        document.querySelector('#submit1').addEventListener('click', () => {
            const content = document.querySelector('#content').value;
            
            const csrftoken = document.querySelector('[name=csrfmiddlewaretoken]').value;
            fetch(`/addPost`, {
                method: "POST",
                body: JSON.stringify ({
                    content: content,
                }),
                credentials: "same-origin",
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json; charset=UTF-8',
                    "X-CSRFToken": csrftoken
                }
            })
            .then(response => response.json())
            .then(result => {
                console.log(result);  
                document.querySelector('#content').value = '';                  
                load_posts_view(-1); 
            });
        });
    }
    else {
        // Display profile_view
        document.querySelector('#addPost').style.display = 'none';
        document.querySelector('#posts_view').style.display = 'block';
        
    }

    // Display posts
    let userID = posts_view.toString();
    fetch(`/posts/${userID}`)
    .then(response => response.json())
    .then(posts => {
        console.log(posts); 

        if (posts_view !== -1) {
            let post1 = posts[0];
            let name = post1['username'];
            let card = document.createElement('div');        

            if (post1['userID_self'] !== posts_view) {
                card.innerHTML =
                    `<div class="card ml-3 mr-3">
                    <div class="card-body">
                        <h5 id="name">${name} <button id="followOrUnfollow" class="button button1"></button></h5>
                        <div>Followers <span id="followers"></span></div>
                        <div>Following <span id="following"></span></div>
                    </div>
                </div>`;
                followStatus(userID, posts_view);
                                

                document.querySelector('#posts_view').append(card);
                let followOrUnfollow = document.querySelector('#followOrUnfollow');
                followOrUnfollow.addEventListener('mouseover', () => {
                    if (followOrUnfollow.innerHTML === 'Following') {
                        followOrUnfollow.innerHTML = 'Unfollow';
                    }
                });
                followOrUnfollow.addEventListener('mouseleave', () => {
                    if (followOrUnfollow.innerHTML === 'Unfollow') {
                        followOrUnfollow.innerHTML = 'Following';
                    }
                });
                followOrUnfollow.addEventListener('click', () => {
                    if (followOrUnfollow.innerHTML === 'Follow') {
                        followOrUnfollow.innerHTML = 'Following';

                        //fetch(`follow/${userID}`)
                        //.then(response => response.json())
                        //.then(result => {
                        //document.querySelector('#following').innerHTML = result['following'];
                        //document.querySelector('#followers').innerHTML = result['followers'];
                        //})

                        // Update "followers" and "following" ids.
                        follow(userID, posts_view);
                    }
                    else if (followOrUnfollow.innerHTML === 'Unfollow') {
                        followOrUnfollow.innerHTML = 'Follow';
                    }
                    else if (followOrUnfollow.innerHTML === 'Following') {
                        followOrUnfollow.innerHTML = 'Follow';
                    }
                });
            }
            else if (post1['userID_self'] === posts_view) {
                card.innerHTML =
                    `<div class="card ml-3 mr-3">
                    <div class="card-body">
                        <h5 id="name">${name} </h5>
                        <div>Followers <span id="followers">0</span></div>
                        <div>Following <span id="following">0</span></div>
                    </div>
                </div>`;
                document.querySelector('#posts_view').append(card);
                followStatus(userID, posts_view);
            }
            
        }

        for (var i = 0; i < posts.length; i++) {
            let post = posts[i];
            let card = document.createElement('div');
            card.innerHTML = 
            `<div class="card ml-3 mr-3">
                <div class="card-body">
                    <div style="font-weight:bold">
                        <a href="#" id="profile${i}">
                            ${post['username']}
                        </a>
                    </div>
                    <div>
                        ${post['content']}
                    </div>
                <div style="font-weight:lighter">
                    ${post['timestamp']}
                </div>
                <div><i class="fa fa-heart" style="font-size:18px;color:red"></i> ${post['likes']}</div>
                </div>
            </div>`;
            document.querySelector('#posts_view').append(card);
            let id = "#profile" + i.toString()            
            document.querySelector(id).addEventListener('click', () => {
                document.querySelector('#posts_view').innerHTML = '';
                load_posts_view(post['userID']);
            });
        }
    });
}  

//function followStatus(userID, posts_view) {
    //fetch(`#followSta/${userID}`)
    //.then(response => response.json())
    //.then(result => {
        //console.log(result);
        //if (current['followStatus'] === False) {
            //document.querySelector('#followOrUnfollow').innerHTML = 'Follow';
        //}
        //else {
            //document.querySelector('#followOrUnfollow').innerHTML = 'Following';
        //}
        //document.querySelector('#followers').value = result['followers'];
        //document.querySelector('#following').value = result['following'];
    //});
//}

