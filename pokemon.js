const API = 'https://pokeapi.co/api/v2/pokemon/';
const name = new URLSearchParams(location.search).get('name');

if (!name) location.href = './index.html';

document.title = name[0].toUpperCase() + name.slice(1);
document.body.classList.add(localStorage.getItem('theme') === 'light' ? 'light' : 'dark');

fetch(API + name)
    .then(r => r.json())
    .then(p => {
        document.querySelector('.pokemonImg').src = p.sprites.other['official-artwork'].front_default;
        document.querySelector('.pokemonName').textContent = `${p.name} #${p.id}`;
        document.querySelector('.pokemonTypes').innerHTML = p.types.map(t =>
            `<span class="type ${t.type.name}">${t.type.name}</span>`).join('');
        document.querySelector('.abilities').innerHTML = p.abilities.map(a =>
            `<div class="ability">${a.ability.name}</div>`).join('');
        document.querySelector('.stats').innerHTML = p.stats.map(s =>
            `<div class="atrr"><span>${s.stat.name}</span><span>${s.base_stat}</span></div>`).join('');
    })
    .catch(() => {
        alert('Pokémon não encontrado!');
        location.href = './index.html';
    });
