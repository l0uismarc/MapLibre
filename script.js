const protocol = new pmtiles.Protocol();
maplibregl.addProtocol("pmtiles", protocol.tile);

maplibregl.accessToken = 'pk.eyJ1IjoibmluYW5vdW4iLCJhIjoiY2pjdHBoZGlzMnV4dDJxcGc5azJkbWRiYSJ9.o4dZRrdHcgVEKCveOXG1YQ';

// Configuration de la carte
var map = new maplibregl.Map({
container: 'map',
style: 'https://openmaptiles.geo.data.gouv.fr/styles/positron/style.json',
customAttribution : '<a href="https://sites-formations.univ-rennes2.fr/mastersigat/"target="_blank">Master SIGAT</a>',
center: [-1.669, 48.114], // lat/long
zoom: 12,
pitch: 0,
bearing: 0,
minZoom : 10,
maxZoom :18
});

// Boutons de navigation
var nav = new maplibregl.NavigationControl();
map.addControl(nav, 'top-left');
// Ajout Echelle cartographique
map.addControl(new maplibregl.ScaleControl({
maxWidth: 120,
unit: 'metric'}));
// Bouton de géolocalisation
map.addControl(new maplibregl.GeolocateControl
({positionOptions: {enableHighAccuracy: true},
trackUserLocation: true,
showUserHeading: true}));

// Ajout Marqueur
const marker1 = new maplibregl.Marker().setLngLat([-1.669099, 48.114799]).addTo(map);

// Contenu de la popup du marqueur
var popup = new maplibregl.Popup({ offset: 25 }).setHTML("<h3>Ma première carte MapLibre</h3><p>Trop cool !</p>");

// Associer Contenu et Marqueur
marker1.setPopup(popup);
map.on('load', function () {
map.addSource('mapbox-streets-v8', {
type: 'vector',
url: 'mapbox://mapbox.mapbox-streets-v8'});
  
//Ajout Communes ADMINEXPRESS
map.addSource("ADMIN_EXPRESS", {
type: "vector",
url: "https://data.geopf.fr/tms/1.0.0/ADMIN_EXPRESS/metadata.json/"});
  
map.addLayer({
id: 'communes',
type: 'line',
source: 'ADMIN_EXPRESS',"source-layer" :'commune',
layout: {'visibility':'visible'}
});

// AJOUT DU CADASTRE ETALAB
map.addSource('Cadastre', {
type: 'vector',
url: 'https://openmaptiles.geo.data.gouv.fr/data/cadastre.json' });

map.addLayer({
id:'Cadastre',
type: 'line',
source: 'Cadastre',"source-layer":'parcelles',
layout: {'visibility': 'none'},
paint: {'line-color': '#000000'},
minzoom:6, 'maxzoom':19 });
map.setPaintProperty('communeslimites', 'line-width', ["interpolate",["exponential",1],["zoom"],16,0.3,18,1]);

//Ajout PLU
map.addSource("PLU", {
type: "vector",
url: "pmtiles://https://raw.githubusercontent.com/l0uismarc/datasigat/main/synthese_plui_2024.pmtiles"});

map.addLayer({
id: "PLU",
type: "fill",
source: "PLU","source-layer": "synthese_plui_2024",
layout: {'visibility':'none'},
paint: {'fill-color': ['match',['get', 'typezone'],
'A', 'red',
'U','yellow',
'N', 'purple',
'Nh','green',
'Ah', 'grey',
'AUs','pink',
'AUc','orange',
'#ccc']}
});

//Ajout contour PLU
map.addLayer({
id: "PLUcontour",
type: "line",
source: "PLU","source-layer": "synthese_plui_2024",
layout: {'visibility':'none'},
paint: {"line-color": "#595b5c","line-opacity": 1, "line-width" : 0.4}
});    

//Ajout batiments 2D
map.addSource("batiments", {
type: "vector",
url: "pmtiles://https://raw.githubusercontent.com/mastersigat/data/main/batirennes.pmtiles"});

map.addLayer({
id: "batifill",
type: "fill",
source: "batiments","source-layer": "batirennes",
layout: {'visibility':'none'},
paint: {"fill-color": "#d62828",
"fill-opacity": 0.35}
});  

// Ajout BDTOPO
map.addSource('BDTOPO', {
type: 'vector',
url: 'https://data.geopf.fr/tms/1.0.0/BDTOPO/metadata.json',
minzoom: 6,
maxzoom: 19
});

//vegetation
map.addLayer({
'id': 'vegetation',
'type': 'fill',
'source': 'BDTOPO',
'source-layer': 'zone_de_vegetation',
'layout': {'visibility':'none'},
'paint': {'fill-color': 'green'},
});

// Ajout lignes de metros
map.addSource('lignes', {
type: 'geojson',
data: 'https://raw.githubusercontent.com/l0uismarc/datasigat/refs/heads/main/metro-du-reseau-star-traces-de-laxe-des-lignes.geojson'});

map.addLayer({
id: 'lignesmetros',
type: 'line',
source: 'lignes',
layout: {'visibility':'visible'},
paint: {'line-width' : 5, 'line-color': ['match',['get', 'ligne'],
'a', 'red',
'b','green',
'#ccc']}
});    

//batiments 3D
map.addLayer({
'id': 'batiments',
'type': 'fill-extrusion',
'source': 'BDTOPO',
'source-layer': 'batiment',
'layout': {'visibility':'visible'},
'paint': {'fill-extrusion-color': '#A9A9A9',
'fill-extrusion-height':{'type': 'identity','property': 'hauteur'},
'fill-extrusion-opacity': 1,
'fill-extrusion-base': 0}
});

//API VLS
$.getJSON('https://data.explore.star.fr/api/explore/v2.1/catalog/datasets/vls-stations-etat-tr/records?limit=57',
function(data) {var geojsonData4 = {
type: 'FeatureCollection',
features: data.results.map(function(element) {
return {type: 'Feature',
geometry: {type: 'Point',
coordinates: [element.coordonnees.lon, element.coordonnees.lat]},
properties: { name: element.nom,
capacity: element.nombreemplacementsactuels, tempsreel: element.nombreemplacementsdisponibles}};
})
};
map.addLayer({ 'id': 'VLS',
'type':'circle',
'source': {'type': 'geojson',
'data': geojsonData4},
'layout': {'visibility':'visible'},
'paint': {'circle-color': 'green'}
});            
});

//API Parcs relais
$.getJSON('https://data.rennesmetropole.fr/api/explore/v2.1/catalog/datasets/tco-parcsrelais-star-etat-tr/records?limit=20',
function(data) {var geojsonData4 = {
type: 'FeatureCollection',
features: data.results.map(function(element) {
return {type: 'Feature',
geometry: {type: 'Point',
coordinates: [element.coordonnees.lon, element.coordonnees.lat]},
properties: { name: element.nom,
capacity: element.jrdinfosoliste}};
})
};

map.addLayer({ 'id': 'Parcsrelais',
'type':'circle',
'source': {'type': 'geojson',
'data': geojsonData4},
'paint': {'circle-color': 'orange','circle-stroke-color' : 'black', 'circle-stroke-width': 1.5}
});            
});

//Interactivité HOVER Parcsrelais
var popup = new maplibregl.Popup({
className: "Mypopup",
closeButton: false,
closeOnClick: false });
map.on('mousemove', function(e) {
var features = map.queryRenderedFeatures(e.point, { layers: ['Parcsrelais']});
// Change the cursor style as a UI indicator.
map.getCanvas().style.cursor = (features.length) ? 'pointer' : '';
if (!features.length) {
popup.remove();
return; }
var feature = features[0];
popup.setLngLat(feature.geometry.coordinates)
.setHTML('<strong>' + feature.properties.name + '</strong>' + '<br>' + '<b>Nombre de places :</b> ' + feature.properties.capacity)
.addTo(map);
});

//Interactivité CLICK VLS
map.on('click', function (e) {
var features = map.queryRenderedFeatures(e.point, { layers: ['VLS'] });
if (!features.length) {
return;
}
var feature = features[0];
var popup = new maplibregl.Popup({ offset: [0, -15] })
.setLngLat(feature.geometry.coordinates)
.setHTML('<h2>' + feature.properties.name + '</h2><h3>'
+"Nombre emplacements : " + feature.properties.capacity + '</h3><p>'
+"Nombre places disponibles : " + feature.properties.tempsreel + '</p>' )
.addTo(map);
});
map.on('mousemove', function (e) {
var features = map.queryRenderedFeatures(e.point, { layers: ['VLS'] });
map.getCanvas().style.cursor = (features.length) ? 'pointer' : '';
});

// Gestion du menu des couches

 switchlayer = function (lname) {
            if (document.getElementById(lname).checked) {
                map.setLayoutProperty(lname, 'visibility', 'visible');
            } else {
                map.setLayoutProperty(lname, 'visibility', 'none');
           }
        }
});

// Configuration onglets geographiques
document.getElementById('Gare').addEventListener('click', function ()
{ map.flyTo({zoom: 18,
center: [-1.672413, 48.103074],
pitch: 145,
bearing: -197.6 });
});