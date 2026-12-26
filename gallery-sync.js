/* Add this file to the repository, then include it before </body> in index.html. */
(function(){
  const SUPABASE_URL='https://refjqjglqkhhobmavtsm.supabase.co';
  const SUPABASE_PUBLISHABLE_KEY='sb_publishable_pHm-M1PlgwpErZAVUBEzsw_31jWJj3W';
  const script=document.createElement('script');
  script.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
  script.onload=async()=>{
    try{
      const db=window.supabase.createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY);
      const {data,error}=await db.from('portfolio_images').select('image_url,title,sort_order,portfolio_categories(name_ar)').order('sort_order').order('created_at',{ascending:false});
      if(error||!data||!data.length)return;
      const gallery=document.querySelector('#portfolio .gallery');if(!gallery)return;
      gallery.innerHTML=data.map((item)=>{
        const img=document.createElement('img');img.src=item.image_url;img.alt=item.title||'Mohamed Nabel Photography';img.loading='lazy';
        const card=document.createElement('div');card.className='photo';card.appendChild(img);return card.outerHTML;
      }).join('');
    }catch(e){console.warn('Portfolio sync unavailable:',e)}
  };
  document.head.appendChild(script);
})();
