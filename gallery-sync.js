
(function () {
  const SUPABASE_URL = 'https://refjqjglqkhhobmavtsm.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_pHm-M1PlgwpErZAVUBEzsw_31jWJj3W';

  const script = document.createElement('script');
  script.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';

  script.onload = async function () {
    try {
      const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

      const { data, error } = await db
        .from('portfolio_images')
        .select('image_url,title,sort_order,portfolio_categories(name_ar)')
        .order('sort_order')
        .order('created_at', { ascending: false });

      if (error) throw error;

      const gallery = document.querySelector('#portfolio .gallery');
      if (!gallery) return;

      const categories = [...new Set(
        (data || []).map(item => {
          const category = item.portfolio_categories;
          return Array.isArray(category)
            ? category[0]?.name_ar
            : category?.name_ar;
        }).filter(Boolean)
      )];

      const filters = document.createElement('div');
      filters.className = 'gallery-filters';
      filters.style.cssText =
        'display:flex;justify-content:center;gap:10px;flex-wrap:wrap;margin:25px 0;';

      const buttons = ['الكل', ...categories];

      buttons.forEach((name, index) => {
        const btn = document.createElement('button');
        btn.textContent = name;
        btn.style.cssText =
          'padding:10px 20px;border:1px solid #b89555;background:' +
          (index === 0 ? '#b89555' : 'transparent') +
          ';color:' + (index === 0 ? '#000' : 'inherit') +
          ';cursor:pointer;border-radius:25px;font:inherit;';

        btn.onclick = () => {
          [...filters.children].forEach(b => {
            b.style.background = 'transparent';
            b.style.color = 'inherit';
          });
          btn.style.background = '#b89555';
          btn.style.color = '#000';

          gallery.querySelectorAll('.photo').forEach(card => {
            card.style.display =
              name === 'الكل' || card.dataset.category === name
                ? ''
                : 'none';
          });
        };

        filters.appendChild(btn);
      });

      gallery.parentNode.insertBefore(filters, gallery);

      gallery.innerHTML = '';

      (data || []).forEach(item => {
        const category = Array.isArray(item.portfolio_categories)
          ? item.portfolio_categories[0]?.name_ar
          : item.portfolio_categories?.name_ar;

        const card = document.createElement('div');
        card.className = 'photo';
        card.dataset.category = category || '';

        const img = document.createElement('img');
        img.src = item.image_url;
        img.alt = item.title || 'Mohamed Nabel Photography';
        img.loading = 'lazy';

        card.appendChild(img);
        gallery.appendChild(card);
      });

    } catch (error) {
      console.error('Gallery sync error:', error);
    }
  };

  document.head.appendChild(script);
})();
