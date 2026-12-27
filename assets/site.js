/* darken the picture a little once you scroll into the reading, and keep the email address out of the page source */
{
const deep=()=>document.documentElement.classList.toggle('deep',scrollY>innerHeight*.35);addEventListener('scroll',deep,{passive:true});deep();
/* arriving on a link to a section: go straight there */
addEventListener('load',()=>{const s=location.hash.length>1&&document.getElementById(location.hash.slice(1));if(s)s.scrollIntoView({behavior:'instant'})});
document.getElementById('mail')?.addEventListener('click',e=>{e.preventDefault();location.href='mailto:'+['srp4326','utexas.edu'].join('@')});
}
