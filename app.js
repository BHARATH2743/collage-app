/* ================= STORAGE ================= */

const Store = {
  get: (k) => JSON.parse(localStorage.getItem(k)) || [],
  set: (k, v) => localStorage.setItem(k, JSON.stringify(v)),
};

/* ================= INIT ================= */

if (!localStorage.getItem("users")) Store.set("users", []);
if (!localStorage.getItem("posts")) Store.set("posts", []);
if (!localStorage.getItem("messages")) Store.set("messages", []);
if (!localStorage.getItem("notifications")) Store.set("notifications", []);

/* ================= THEME ================= */

if (localStorage.getItem("theme") === "dark") {
  document.body.classList.add("dark");
}

function toggleTheme() {
  document.body.classList.toggle("dark");

  localStorage.setItem(
    "theme",
    document.body.classList.contains("dark") ? "dark" : "light"
  );
}

/* ================= AUTH ================= */

function protect() {
  const user = localStorage.getItem("currentUser");

  if (!user) {
    location.replace("login.html");
  }
}

function logout() {
  localStorage.removeItem("currentUser");
  location.replace("login.html");
}

/* ================= REGISTER ================= */

function registerUser() {
  const email = document.getElementById("emailInput").value.trim();
  const password = document.getElementById("passwordInput").value.trim();
  const confirm = document.getElementById("confirmPasswordInput").value.trim();
  const recovery = document.getElementById("recoveryEmailInput").value.trim();

  if (email === "" || password === "" || confirm === "") {
    alert("Please fill all fields");
    return;
  }

  if (password !== confirm) {
    alert("Passwords do not match");
    return;
  }

  const users = Store.get("users");

  if (users.find((u) => u.email === email)) {
    alert("User already exists");
    return;
  }

  const newUser = {
    email: email,
    password: password,
    recoveryEmail: recovery,
    name: email.split("@")[0],
    followers: [],
    following: [],
    id: Date.now(),
  };

  users.push(newUser);
  Store.set("users", users);

  localStorage.setItem("currentUser", email);

  alert("Account created successfully");

  location.replace("index.html");
}

/* ================= LOGIN ================= */

function loginUser() {
  const email = document.getElementById("emailInput").value.trim();
  const password = document.getElementById("passwordInput").value.trim();

  const users = Store.get("users");

  const user = users.find(
    (u) => u.email === email && u.password === password
  );

  if (!user) {
    alert("Invalid email or password");
    return;
  }

  localStorage.setItem("currentUser", user.email);

  location.replace("index.html");
}

/* ================= POSTS ================= */

function createPost(){

const text = document.getElementById("postText").value.trim();
const file = document.getElementById("postImage").files[0];

if(!text && !file){
alert("Write something or add image");
return;
}

const posts = Store.get("posts");

const savePost = (img=null) => {

posts.unshift({
id: Date.now(),
user: localStorage.getItem("currentUser"),
text: text,
image: img,
likes: 0
});

Store.set("posts", posts);

/* redirect to index page after posting */
window.location.href = "index.html";

};

if(file){

const reader = new FileReader();

reader.onload = function(){
savePost(reader.result);
};

reader.readAsDataURL(file);

}else{

savePost();

}

}
/* ================= LOAD FEED ================= */
function loadFeed(){

const feed = document.getElementById("feed");
if(!feed) return;

feed.innerHTML="";

const posts = JSON.parse(localStorage.getItem("posts")) || [];
const currentUser = localStorage.getItem("currentUser");

posts.forEach(p=>{

let deleteBtn="";

if(p.user===currentUser){
deleteBtn = `<span class="delete" onclick="deletePost(${p.id})">Delete</span>`;
}

feed.innerHTML +=   `
<div class="post">

<div class="post-header">
<span>${p.user}</span>
</div>

${p.text ? `<p>${p.text}</p>` : ""}

${p.image ? `<img src="${p.image}">` : ""}

<button class="like-btn">❤️ ${p.likes}</button>

</div>
`;

});

}
function deletePost(id){

if(!confirm("Delete this post?")) return;

let posts = JSON.parse(localStorage.getItem("posts")) || [];

posts = posts.filter(p => p.id !== id);

localStorage.setItem("posts", JSON.stringify(posts));

loadFeed();

}
/* ================= LIKE POST ================= */

function likePost(id) {
  const posts = Store.get("posts");

  const post = posts.find((p) => p.id === id);

  if (!post) return;

  post.likes++;

  Store.set("posts", posts);

  loadFeed();
}

function deletePost(id){

if(!confirm("Delete this post?")) return;

const posts=Store.get("posts").filter(p=>p.id!==id);

Store.set("posts",posts);

loadFeed();

}
/* ================= PROFILE ================= */

function loadProfile() {
  const users = Store.get("users");

  const user = users.find(
    (u) => u.email === localStorage.getItem("currentUser")
  );

  if (!user) return;

  document.getElementById("profileName").textContent = user.name;
  document.getElementById("profileEmail").textContent = user.email;
  document.getElementById("profileId").textContent = user.id;

  document.getElementById("followersCount").textContent =
    user.followers.length;

  document.getElementById("followingCount").textContent =
    user.following.length;
}

/* ================= EDIT PROFILE ================= */

function loadEditProfile() {
  const users = Store.get("users");

  const user = users.find(
    (u) => u.email === localStorage.getItem("currentUser")
  );

  if (!user) return;

  document.getElementById("editName").value = user.name;
  document.getElementById("editEmail").value = user.email;
  document.getElementById("editRecoveryEmail").value =
    user.recoveryEmail || "";
}

function updateProfile() {
  const users = Store.get("users");

  const index = users.findIndex(
    (u) => u.email === localStorage.getItem("currentUser")
  );

  if (index === -1) return;

  users[index].name =
    document.getElementById("editName").value || users[index].name;

  users[index].recoveryEmail =
    document.getElementById("editRecoveryEmail").value;

  const newPassword = document.getElementById("editPassword").value;

  if (newPassword) {
    users[index].password = newPassword;
  }

  Store.set("users", users);

  location.replace("profile.html");
}

/* ================= DELETE ACCOUNT ================= */

function deleteAccount() {
  const email = localStorage.getItem("currentUser");

  if (!confirm("Delete account permanently?")) return;

  Store.set(
    "users",
    Store.get("users").filter((u) => u.email !== email)
  );

  Store.set(
    "posts",
    Store.get("posts").filter((p) => p.user !== email)
  );

  localStorage.removeItem("currentUser");

  location.replace("login.html");
}
function submitIssue(){

const target=document.getElementById("issueTarget").value;
const text=document.getElementById("issueText").value.trim();

if(target===""){
alert("Please select whom to raise the issue");
return;
}

if(text===""){
alert("Please describe your issue");
return;
}

const issues=Store.get("issues");

issues.push({
id:Date.now(),
user:localStorage.getItem("currentUser"),
target:target,
text:text,
date:new Date().toLocaleString()
});

Store.set("issues",issues);

alert("Issue submitted successfully");

location.href="success.html";

}
function loadMyPosts(){

const container=document.getElementById("myPosts");
if(!container) return;

container.innerHTML="";

const posts=JSON.parse(localStorage.getItem("posts")) || [];
const currentUser=localStorage.getItem("currentUser");

const myPosts=posts.filter(p=>p.user===currentUser);

myPosts.forEach(p=>{

container.innerHTML+=`

<div class="post">

<div class="post-header">
<span>${p.user}</span>
<span class="delete" onclick="deletePost(${p.id})">Delete</span>
</div>

${p.text ? `<p>${p.text}</p>`:""}

${p.image ? `<img src="${p.image}">`:""}

<button class="like-btn">❤️ ${p.likes}</button>

</div>

`;

});

}
