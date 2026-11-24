export function initSortMenu(menu, onSort) {
  const trigger = menu.querySelector('summary');
  const caption = menu.querySelector('#sort-label');
  const options = menu.querySelector('fieldset');

  function close(restoreFocus = false) {
    menu.open = false;
    if (restoreFocus) trigger.focus();
  }

  trigger.addEventListener('click', event => {
    if (menu.getAttribute('aria-disabled') === 'true') event.preventDefault();
  });

  options.addEventListener('change', ({ target }) => {
    caption.textContent = target.nextElementSibling.textContent;
    onSort(target.value);
  });

  options.addEventListener('click', ({ target }) => {
    if (target.matches('input[type="radio"]')) close(true);
  });

  document.addEventListener('pointerdown', ({ target }) => {
    if (menu.open && !menu.contains(target)) close();
  });

  menu.addEventListener('focusout', ({ relatedTarget }) => {
    if (menu.open && relatedTarget && !menu.contains(relatedTarget)) close();
  });

  menu.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) {
      event.preventDefault();
      close(true);
    }
  });
}
