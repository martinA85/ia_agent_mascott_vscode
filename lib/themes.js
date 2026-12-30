// Un thème = un décor (media/view.js pour l'aquarium, media/land.js pour les autres) et son vocabulaire.
module.exports = {
  aquarium: { label: '$(circle-large-outline) Aquarium', detail: 'Un petit poisson-clown et son anémone', words: [] },
  trex: { label: '$(flame) T-Rex', detail: 'Un bébé T-Rex au pied de son volcan', words: [
    [/paillette/g, 'côtelette'], ['Blub !', 'Grrr… ouf !'], ['Et une longueur… et deux…', 'Et un sprint… et deux…'],
    ['Les tests tournent en fond…', 'Les tests couvent en fond…']] },
  magicien: { label: '$(beaker) Magicien', detail: 'Un petit magicien qui concocte des potions', words: [
    [/paillette/g, 'biscuit'], ['Blub !', 'Abracadabra !'], ['Et une longueur… et deux…', 'Un sort… et puis deux…'],
    ['Les tests tournent en fond…', 'Les tests mijotent en fond…'], [/^Je réfléchis…$/, 'Je touille, je réfléchis…']] }
};
