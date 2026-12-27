
(function () {
  const SUPABASE_URL = 'https://refjqjglqkhhobmavtsm.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_pHm-M1PlgwpErZAVUBEzsw_31jWJj3W';
  const PAGE_SIZE = 6;

  const categoryEnglish = {
    'أفراح': 'Weddings',
    'الأفراح': 'Weddings',
    'افراح': 'Weddings',
    'زفاف': 'Weddings',
    'خطوبة': 'Engagements',
    'الخطوبة': 'Engagements',
    'كتب كتاب': 'Katb Ketab',
    'كتب الكتاب': 'Katb Ketab',
    'مناسبات': 'Events',
    'جلسات': 'Sessions'
  };

  const isEnglish = () => document.body.classList.contains('en');

  function getCategory(item) {
    const category = item.portfolio_categories;
    return Array.isArray(category)
      ? category[0]?.name_ar
      : category?.name_ar;
  }

  function getEnglishCategory(name) {
    const clean = name.trim();
    return categoryEnglish[clean] || clean;
  }

  function localizedElement(element, arabic, english) {
    element.dataset.ar = arabic;
    element.dataset.en = english;
    element.textContent = isEnglish() ? english : arabic;
  }

  const script = document.createElement('script');
  script.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';

  script.onload = async function () {
    try {
      const db = window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_KEY
      );

      const { data, error } = await db
        .from('portfolio_images')
        .select('image_url,title,sort_order,portfolio_categories(name_ar)')
        .order('sort_order')
        .order('created_at', { ascending: false });

      if (error) throw error;

      const gallery = document.querySelector('#portfolio .gallery');
      if (!gallery) return;

      const parent = gallery.parentNode;

      // Prevent duplicate controls
      parent.querySelector('.gallery-filters')?.remove();
      parent.querySelector('.gallery-prompt')?.remove();
      parent.querySelector('.gallery-actions')?.remove();

      // Do not show photos until a category is selected
      gallery.innerHTML = '';
      gallery.style.display = 'none';

      const categories = [
        ...new Set((data || []).map(getCategory).filter(Boolean))
      ];

      const prompt = document.createElement('p');
      prompt.className = 'gallery-prompt';
      prompt.style.cssText =
        'text-align:center;color:#aaa39a;margin:20px 0;font-size:14px;';

      localizedElement(
        prompt,
        'اختار القسم اللي حابب تتفرج عليه',
        'Choose a collection to explore'
      );

      const filters = document.createElement('div');
      filters.className = 'gallery-filters';
      filters.style.cssText =
        'display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;margin:25px 0 35px;';

      const actions = document.createElement('div');
      actions.className = 'gallery-actions';
      actions.style.cssText =
        'display:none;justify-content:center;gap:12px;flex-wrap:wrap;margin:28px 0;';

      const backButton = document.createElement('button');
      backButton.type = 'button';
      backButton.className = 'gallery-action-btn';

      localizedElement(
        backButton,
        'العودة للأقسام',
        'Back to collections'
      );

      const moreButton = document.createElement('button');
      moreButton.type = 'button';
      moreButton.className = 'gallery-action-btn';

      localizedElement(
        moreButton,
        'عرض المزيد من الصور',
        'Show more photos'
      );

      [backButton, moreButton].forEach(button => {
        button.style.cssText =
          'padding:11px 22px;border:1px solid #c6a66a;background:transparent;color:#e5d1a5;border-radius:25px;cursor:pointer;font:inherit;';
      });

      parent.insertBefore(prompt, gallery);
      parent.insertBefore(filters, gallery);
      actions.append(backButton, moreButton);
      gallery.insertAdjacentElement('afterend', actions);

      if (!categories.length) {
        localizedElement(
          prompt,
          'لا توجد صور متاحة حاليًا.',
          'No photos available yet.'
        );
        filters.style.display = 'none';
        return;
      }

      // Build photo cards
      const cards = [];

      (data || []).forEach(item => {
        const category = getCategory(item);
        if (!category || !item.image_url) return;

        const card = document.createElement('div');
        card.className = 'photo';
        card.dataset.category = category;
        card.style.display = 'none';

        const img = document.createElement('img');
        img.src = item.image_url;
        img.alt = item.title || 'Mohamed Nabel Photography';
        img.loading = 'lazy';

        card.appendChild(img);
        gallery.appendChild(card);
        cards.push(card);
      });

      let selectedCategory = null;
      let visibleCount = PAGE_SIZE;

      function updateGallery() {
        const matchingCards = cards.filter(
          card => card.dataset.category === selectedCategory
        );

        matchingCards.forEach((card, index) => {
          card.style.display = index < visibleCount ? '' : 'none';
        });

        cards.forEach(card => {
          if (card.dataset.category !== selectedCategory) {
            card.style.display = 'none';
          }
        });

        gallery.style.display = 'grid';
        actions.style.display = 'flex';
        moreButton.style.display =
          matchingCards.length > visibleCount ? '' : 'none';
      }

      categories.forEach(name => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'gallery-category-btn';

        localizedElement(
          btn,
          name,
          getEnglishCategory(name)
        );

        btn.style.cssText =
          'padding:15px 14px;border:1px solid rgba(198,166,106,.4);background:linear-gradient(145deg,#15130f,#0d0d0d);color:#e5d1a5;cursor:pointer;border-radius:8px;font:inherit;transition:.25s;';

        btn.onmouseenter = () => {
          btn.style.borderColor = '#c6a66a';
          btn.style.background = '#201b12';
        };

        btn.onmouseleave = () => {
          if (selectedCategory !== name) {
            btn.style.background =
              'linear-gradient(145deg,#15130f,#0d0d0d)';
          }
        };

        btn.onclick = () => {
          selectedCategory = name;
          visibleCount = PAGE_SIZE;

          filters.querySelectorAll('button').forEach(button => {
            button.style.background =
              'linear-gradient(145deg,#15130f,#0d0d0d)';
            button.style.borderColor =
              'rgba(198,166,106,.4)';
          });

          btn.style.background = '#b89555';
          btn.style.color = '#090909';
          btn.style.borderColor = '#b89555';

          updateGallery();
        };

        filters.appendChild(btn);
      });

      moreButton.onclick = () => {
        visibleCount += PAGE_SIZE;
        updateGallery();
      };

      backButton.onclick = () => {
        selectedCategory = null;
        visibleCount = PAGE_SIZE;

        gallery.style.display = 'none';
        actions.style.display = 'none';

        filters.querySelectorAll('button').forEach(button => {
          button.style.background =
            'linear-gradient(145deg,#15130f,#0d0d0d)';
          button.style.color = '#e5d1a5';
          button.style.borderColor =
            'rgba(198,166,106,.4)';
        });
      };

    } catch (error) {
      console.error('Gallery sync error:', error);
    }
  };

  script.onerror = function () {
    console.error('Could not load Supabase library.');
  };

  document.head.appendChild(script);
})();
