document.addEventListener('DOMContentLoaded', function() {
    load_posts_view(-1);
    document.querySelector('#FollowedPosts').addEventListener('click', () => {
        getFollowedPosts();
    });

});


function getFollowedPosts() {
    document.querySelector('#posts_view').style.display = 'block';
    document.querySelector('#posts_view').innerHTML = '';
    document.querySelector('#addPost').style.display = 'none';

    fetch('followedPosts')
    .then(response => response.json())
    .then(posts => {
        console.log(posts);
        for (var i = 0; i < posts.length; i++) {
            //for (var j = 0; j < posts[i].length; j++) {
                //let post = posts[i][j];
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
            let id = "#profile" + i.toString();
            document.querySelector(id).addEventListener('click', () => {
                document.querySelector('#posts_view').innerHTML = '';

                load_posts_view(post['userID']);
            });
            //}       
        }
            
    });    
}


function load_posts_view(posts_view) {
    document.querySelector('#posts_view').innerHTML = '';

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

function follow(userID, posts_view) {
    fetch(`follow/${userID}`)
    .then(response => response.json())
    .then(result => {
        console.log(result);
        document.querySelector('#following').innerHTML = result['following'];
        document.querySelector('#followers').innerHTML = result['followers'];
        
    });
}


function followStatus(userID, posts_view) {
    fetch(`followSta/${userID}`)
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