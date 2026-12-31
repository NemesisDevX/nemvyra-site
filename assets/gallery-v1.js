'use strict';
document.querySelectorAll('.af-gallery').forEach(frame => {
  const ar = frame.closest('[data-locale]').lang === 'ar';
  const views = [
    ['ide-dark','Editor','المحرر','Read your code alongside the agent conversation.','راجع الكود وتابع محادثتك مع المساعد جنبًا إلى جنب.'],
    ['model-picker','Models','النماذج','Inspect the model menu before starting a task.','استعرض قائمة النماذج قبل بدء المهمة.'],
    ['terminal','Terminal','الطرفية','Follow command output directly below the editor.','تابع نتائج الأوامر أسفل المحرر مباشرة.'],
    ['ide-light','Light theme','المظهر الفاتح','See the same workspace in the light theme.','شاهد مساحة العمل نفسها بالمظهر الفاتح.']
  ];
  const controls = frame.querySelector('.af-controls');
  const link = frame.querySelector('.af-zoom');
  const image = link.querySelector('img');
  views.forEach(([file,en,arabic,caption,translation],index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = ar ? arabic : en;
    button.setAttribute('aria-pressed', String(index === 0));
    button.addEventListener('click', () => {
      for (const other of controls.children) other.setAttribute('aria-pressed',String(other === button));
      link.href = '/assets/product/arcforge/' + file + '.png';
      image.src = link.href;
      image.alt = 'Arcforge · ' + button.textContent;
      frame.querySelector('[data-count]').textContent = '0' + (index+1) + ' / 04';
      frame.querySelector('.af-caption').textContent = ar ? translation : caption;
    });
    controls.append(button);
  });
  controls.hidden = false;
});
