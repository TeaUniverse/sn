document.addEventListener('DOMContentLoaded', function() {
    
    //console.log(document.querySelector('#followOrUnfollow').value);
    if (document.getElementById('followOrUnfollow')) {
        let userID = document.querySelector('#followOrUnfollow').value;    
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





