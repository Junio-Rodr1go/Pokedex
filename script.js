const API = 'https://pokeapi.co/api/v2/pokemon/';
const pokemonsDiv = document.querySelector('.pokemons');
const favoritesDiv = document.querySelector('.favorites');
const titleFavorite = document.querySelector('.titleFavorite');
const searchInput = document.querySelector('.searchInput');
let offset = 0;

function applyTheme(isDark) {
    document.body.classList.toggle('dark', isDark);
    document.body.classList.toggle('light', !isDark);
    document.querySelector('#toggleMode').textContent = isDark ? '☀️' : '🌙';
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
}

document.querySelector('#toggleMode').onclick = () => {
    applyTheme(!document.body.classList.contains('dark'));
};

applyTheme(localStorage.getItem('theme') !== 'light');

function buildCard(poke, isClone = false) {
    const isFav = !!localStorage.getItem(poke.name);
    const div = document.createElement('div');
    div.className = 'pokemonDiv';
    div.dataset.name = poke.name;

    const types = poke.types.map(t => `<span class="type ${t.type.name}">${t.type.name}</span>`).join('');

    div.innerHTML = `
        <img class="sprite" src="${poke.sprites.front_default}" alt="${poke.name}">
        <div class="informations">
            <a href="pokemon.html?name=${poke.name}">
                <h3 class="name">${poke.name}</h3>
            </a>
            ${types}
        </div>
        <button class="favorite ${isFav ? 'active' : ''}" title="Favoritar"></button>
    `;

    div.querySelector('.favorite').onclick = (e) => toggleFavorite(poke, div, e.currentTarget);
    return div;
}

function toggleFavorite(poke, card, btn) {
    const isFav = !!localStorage.getItem(poke.name);
    if (isFav) {
        localStorage.removeItem(poke.name);
        btn.classList.remove('active');
        const favCard = favoritesDiv.querySelector(`[data-name="${poke.name}"]`);
        if (favCard) favoritesDiv.removeChild(favCard);
        // Sync main card star
        const mainCard = pokemonsDiv.querySelector(`[data-name="${poke.name}"] .favorite`);
        if (mainCard) mainCard.classList.remove('active');
    } else {
        localStorage.setItem(poke.name, '1');
        btn.classList.add('active');
        favoritesDiv.appendChild(buildCard(poke, true));
        // Sync main card star
        const mainCard = pokemonsDiv.querySelector(`[data-name="${poke.name}"] .favorite`);
        if (mainCard) mainCard.classList.add('active');
    }
    titleFavorite.style.display = favoritesDiv.children.length ? 'block' : 'none';
}

async function loadPokemons() {
    const res = await fetch(`${API}?offset=${offset}&limit=21`);
    const json = await res.json();
    const pokemons = await Promise.all(json.results.map(p => fetch(API + p.name).then(r => r.json())));
    pokemons.sort((a, b) => a.id - b.id).forEach(p => pokemonsDiv.appendChild(buildCard(p)));
    offset += 21;
}

async function searchPokemon() {
    const name = searchInput.value.trim().toLowerCase();
    if (!name) return;
    try {
        const res = await fetch(API + name);
        if (!res.ok) throw new Error();
        window.location.href = `pokemon.html?name=${name}`;
    } catch {
        alert('Pokémon não encontrado!');
    }
}

document.querySelector('.searchButton').onclick = searchPokemon;
searchInput.addEventListener('keydown', e => e.key === 'Enter' && searchPokemon());
document.querySelector('.viewMore').onclick = loadPokemons;

// Carregar favoritos salvos
async function loadFavorites() {
    const keys = Object.keys(localStorage).filter(k => k !== 'theme');
    if (!keys.length) return;
    const pokemons = await Promise.all(keys.map(k => fetch(API + k).then(r => r.json()).catch(() => null)));
    pokemons.filter(Boolean).forEach(p => favoritesDiv.appendChild(buildCard(p, true)));
    titleFavorite.style.display = 'block';
}

loadFavorites();
loadPokemons();
