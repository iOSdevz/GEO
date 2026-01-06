// server.js
const express = require('express');
const app = express();
app.use(express.json());

// Координаты центра Чувашии (пример: Чебоксары)
const TARGET_LAT = 56.1439;
const TARGET_LON = 47.2489;
const RADIUS_KM = 50; // Радиус в километрах

function haversineDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Радиус Земли в км
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
}

app.post('/check-location', (req, res) => {
    const { lat, lon } = req.body;
    
    if (!lat || !lon) {
        return res.status(400).json({ error: 'Координаты не предоставлены' });
    }

    const distance = haversineDistance(lat, lon, TARGET_LAT, TARGET_LON);
    const insideRadius = distance <= RADIUS_KM;

    res.json({
        insideRadius,
        distance: Math.round(distance),
        chatLink: insideRadius ? "https://t.me/chatcheb" : null
    });
});

app.listen(3000, () => console.log('Server running on port 3000'));
