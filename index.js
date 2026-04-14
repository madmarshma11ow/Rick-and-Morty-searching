document.addEventListener('DOMContentLoaded', () => {
  function getElement(className) {
    return document.querySelector(`.${className}`);
  }
  const searchInput = getElement('search-container__search');
  const prevBtn = getElement('search-container-pagination__prev-btn');
  const nextBtn = getElement('search-container-pagination__next-btn');
  const paginationInfo = getElement('search-container-pagination-info');
  const cardsContainer = getElement('cards');
  const cardInfoJson = getElement('card-info__json');
  const loader = getElement('loader');
  const errorElement = getElement('error');

  let maxPage,
    currentPage = 1;
  let prevPageUrl,
    nextPageUrl = '';
  let timerId;

  searchInput.addEventListener('keypress', (event) => {
    searchInput.value = event.target.value;
    loader.style.display = '';
    cardsContainer.innerText = '';
    paginationInfo.innerText = '';
    cardInfoJson.style.display = 'none';
    prevBtn.disabled = true;
    nextBtn.disabled = true;
    currentPage = 1;
    errorElement.innerText = '';
    debounce(
      getCharacterCards,
      400,
    )(`https://rickandmortyapi.com/api/character/?name=${event.target.value}`);
  });

  prevBtn.addEventListener('click', () => {
    loader.style.display = '';
    cardsContainer.innerText = '';
    cardInfoJson.style.display = 'none';
    if (currentPage !== 1) {
      getCharacterCards(prevPageUrl);
      nextBtn.disabled = false;
      currentPage -= 1;
    }
  });
  nextBtn.addEventListener('click', () => {
    loader.style.display = '';
    cardsContainer.innerText = '';
    cardInfoJson.style.display = 'none';
    if (currentPage !== maxPage) {
      getCharacterCards(nextPageUrl);
      prevBtn.disabled = false;
      currentPage += 1;
    }
  });

  cardsContainer.addEventListener('click', async (event) => {
    cardInfoJson.style.display = '';
    cardInfoJson.innerText = await getCharacterInfo(
      `https://rickandmortyapi.com/api/character/${event.target.closest('.cards-card').id}`,
    );
  });

  function debounce(func, delay) {
    return function (...args) {
      if (timerId) {
        clearTimeout(timerId);
      }
      timerId = setTimeout(() => {
        func.apply(this, args);
      }, delay);
    };
  }

  async function getCharacterInfo(characterUrl) {
    return await fetch(characterUrl)
      .then((response) => response.json())
      .then((data) => JSON.stringify(data, null, 2))
      .catch((err) => console.error(err));
  }
  async function getCharacterCards(url) {
    errorElement.innerText = '';
    await fetch(url)
      .then((response) => {
        if (response.status === 404) {
          loader.style.display = 'none';
          errorElement.innerText = 'no results';
          throw new Error('no results');
        }
        return response.json();
      })
      .then((data) => {
        loader.style.display = 'none';
        maxPage = data.info.pages;
        paginationInfo.innerText = `Page ${currentPage} of ${maxPage}`;
        nextBtn.disabled = currentPage === maxPage ? true : false;
        prevBtn.disabled = currentPage === 1 ? true : false;

        prevPageUrl = data.info.prev;
        nextPageUrl = data.info.next;
        renderCards(data.results);
      })
      .catch((err) => {
        loader.style.display = 'none';
        errorElement.innerText = err.message;
      });
  }

  function renderCards(cardsArr) {
    cardsContainer.innerHTML = cardsArr
      .map((e) => {
        return `
     <div id="${e.id}" class="cards-card">
        <img class="cards-card__img" src="${e.image}" />
        <span class="cards-card__name">${e.name}</span>
     </div>
     `;
      })
      .join('');
  }
});
