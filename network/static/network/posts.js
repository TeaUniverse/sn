document.addEventListener('DOMContentLoaded', function() {
    
    //console.log(document.querySelector('#followOrUnfollow').value);
    if (document.getElementById('followOrUnfollow')) {
        let userID = document.querySelector('#followOrUnfollow').value;    
        followStatus(userID);
        followUnfollow();            
    }    
    
    document.querySelectorAll('#edit').forEach(containerEdit => {
        let postID = parseInt(containerEdit.dataset.edit);
        editPost(postID);
    })
    
    document.querySelectorAll('#heart').forEach(containerHeart => {
        let postID = containerHeart.dataset.heart;
        console.log(postID);
        document.querySelector(`[data-heart="${postID}"]`).addEventListener('click', () => {
            fetch(`/likeUnlike/${postID.toString()}`)
                .then(response => response.json())
                .then(result => {
                    //console.log(result);                    
                    document.querySelector(`[data-likes="${postID}"]`).innerHTML = result['hearts'];
                })
        })
    })
})


function editPost(postID) {
    document.querySelector(`[data-edit="${postID}"]`).addEventListener('click', () => {
        let element = document.createElement('div');
        let postContent = document.querySelector(`[data-postContent="${postID}"]`).innerHTML;
        element.innerHTML = `
        <textarea id="editText" maxlength="200" rows="3" cols="50" required>${postContent}</textarea>
        <input id="submit2" type="submit" class="btn btn-primary inline" value="Submit">
        `
        document.querySelector(`[data-edit="${postID}"]`).style.display = 'none';
        document.querySelector(`[data-textArea="${postID}"]`).append(element);
        document.querySelector(`#submit2`).addEventListener('click', () => {

            const content = document.querySelector('#editText').value;
            const csrftoken = document.querySelector('[name=csrfmiddlewaretoken]').value;
            const postID1 = document.querySelector(`[data-edit="${postID}"]`).value;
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
                    document.querySelector(`[data-postContent="${postID}"]`).innerHTML = result['result'];
                    document.querySelector(`[data-textArea="${postID}"]`).innerHTML = '';
                    document.querySelector(`[data-edit="${postID}"]`).style.display = 'block';
                });
        });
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





