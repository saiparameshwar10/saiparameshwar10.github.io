/* darken the picture a little once you scroll into the reading, and keep the email address out of the page source */
{
const end=document.querySelector('.bye'),deep=()=>document.documentElement.classList.toggle('deep',scrollY>innerHeight*.35&&!(end&&end.getBoundingClientRect().top<innerHeight*.45)); /* the home page ends on the clear picture again */
addEventListener('scroll',deep,{passive:true});deep();
/* arriving on a link to a section: go straight there */
addEventListener('load',()=>{const s=location.hash.length>1&&document.getElementById(location.hash.slice(1));if(s)s.scrollIntoView({behavior:'instant'})});
document.getElementById('mail')?.addEventListener('click',e=>{e.preventDefault();location.href='mailto:'+['srp4326','utexas.edu'].join('@')});
/* clicking the name on another page opens the home page and plays its video; on the home page, index.html handles the click */
if(!document.getElementById('word'))document.querySelector('.mark')?.addEventListener('click',()=>{try{sessionStorage.setItem('play-name-video','1')}catch{}});
}
