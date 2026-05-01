let sidebar = document.querySelector(".sidebar");
let menu = document.querySelector(".menu-icn");
let menu_btn = document.querySelector(".i1");
let clos = document.querySelector(".i2");

clos.style.display = "none";
menu_btn.style.display = "block";
sidebar.classList.remove("active");

menu_btn.addEventListener("click", () => {
  sidebar.classList.add("active"); 
  sidebar.style.backgroundColor = "#67a9e3";

  menu_btn.style.display = "none";
  clos.style.display = "block";

  menu.style.backgroundColor = "#67a9e3";
});


clos.addEventListener("click", () => {
  sidebar.classList.remove("active"); 
  menu_btn.style.display = "block";
  clos.style.display = "none";

  menu.style.backgroundColor = "#f5f5f5";
});

let links = document.querySelectorAll(".sidebar a");

links.forEach(link => {
  link.addEventListener("click", () => {
    links.forEach(l => l.classList.remove("active-link"));
    link.classList.add("active-link");
  });
});