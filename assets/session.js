(async()=>{
 const fail=new URLSearchParams(location.search).get('login')==='failed';
 const panels=document.querySelectorAll('.signin-box');
 async function refresh(){
  let state;
  try{const res = await fetch('/api/session',{cache:'no-store'}); if (res.ok) { const data = await res.json(); if (data?.enabled === true) { state = data; } } } catch (error) { console.error('Error refreshing session:', error); }
  for(const box of panels){
   const ar=box.closest('[lang]').lang==='ar';
   const label=(a,b)=>ar?b:a;
   const btn=box.querySelector('button'),status=box.querySelector('.status-pill');
   btn.disabled=!state?.enabled;
   if(!state?.enabled)continue;
   status.textContent=state.name|| (fail?label('Sign-in did not finish. Try again.','الدخول لم يكتمل. جرّب تاني.'):label('Google · Web account','حساب الموقع · Google'));
   btn.textContent=state.name?label('Sign out','تسجيل الخروج'):label('Continue with Google','المتابعة باستخدام Google');
   btn.onclick=async()=>{
    if(!state.name){location.assign('/api/session?op=start');return}
    btn.disabled=true;
    try{const res=await fetch('/api/session?op=logout',{method:'POST'});if(!res.ok)throw Error();location.replace('/account/')}
    catch{status.textContent=label('Could not sign out. Retry.','تعذّر تسجيل الخروج. حاول تاني.');btn.disabled=false}
   };
  }
 }
 await refresh();
})();
