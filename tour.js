const views=[
 ['Body Map','body','See which muscles you trained and review estimated fatigue before choosing your next session.'],
 ['Today','faithful-today','Review movement and readiness, then move a planned session to another day.'],
 ['Workout','faithful-workout','Check your previous sets, targets and weights before starting each exercise.'],
 ['Food','food','Compare logged protein, water and fiber with your goals. See where entries have missing values.'],
 ['Sleep','sleep','Follow sleep duration against your goal and open a weekly review when you need more detail.']
];
const get=id=>document.getElementById(id), modal=document.querySelector('dialog');
views.forEach(([label,file,description],index)=>{
 const button=document.createElement('button');
 button.textContent=label;
 button.onclick=()=>{
  for(const item of get('choices').children)item.setAttribute('aria-pressed',String(item===button));
  get('shot').src=file+'.webp';get('shot').alt=label+' workspace with sample data';
  get('count').textContent='0'+(index+1)+' / 05';
  get('caption').textContent=description;
 };
 get('choices').append(button);
 if(!index)button.click();
});
get('zoom').onclick=()=>{
 const image=modal.querySelector('img');
 image.src=get('shot').src;image.alt=get('shot').alt;
 modal.showModal();
};
modal.onclick=e=>{if(e.target.tagName!=='IMG')modal.close()};