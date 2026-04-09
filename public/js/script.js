const socket = io()

socket.on('connect', () => {
    console.log('hey')
})

if (navigator.geolocation) {
    navigator.geolocation.watchPosition((position) => {
        const { latitude, longitude } = position.coords
        socket.emit('send-location', { latitude, longitude })
    }, (error) => {
        console.error(error)
    }, {
        enableHighAccuracy: true,
        timeout: 5000,
        maximumAge: 0
    })
}

const map = L.map('map').setView([0, 0], 2)

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors',
    maxZoom: 15,
}).addTo(map)

//L.marker([0, 0]).addTo(map).bindPopup('Starting position')

const markers = {}

socket.on('recieve-location', (data) => {
    const {id, latitude, longitude} = data
    if(markers[id]){
        markers[id].setLatLng([latitude, longitude])
    }
    else{
        markers[id] = L.marker([latitude, longitude]).addTo(map)
    }
})

socket.on('user-disconnected', (id) => {
    if(markers[id]){
        map.removeLayer(markers[id])
        delete markers[id]
    }
})