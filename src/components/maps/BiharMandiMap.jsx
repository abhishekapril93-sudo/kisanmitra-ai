import React from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

export function BiharMandiMap({ items = [], center = [25.55, 85.75], zoom = 7, onSelectMandi }) {
  return (
    <div className="w-full h-72 sm:h-80 rounded-2xl overflow-hidden border border-[#123C2A]/15">
      <MapContainer center={center} zoom={zoom} scrollWheelZoom={false} className="w-full h-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {items.map((item) => (
          <CircleMarker
            key={item.id || `${item.mandi}-${item.crop}`}
            center={[item.lat, item.lon]}
            radius={10}
            pathOptions={{
              color: '#123C2A',
              weight: 2.5,
              fillColor: '#F4C542',
              fillOpacity: 0.9,
            }}
            eventHandlers={{
              click: () => {
                if (onSelectMandi) onSelectMandi(item);
              },
            }}
          >
            <Popup>
              <div className="text-xs space-y-1">
                <p className="font-bold text-[#123C2A]">{item.mandi}</p>
                <p className="text-[#4A5550]">{item.district}, Bihar</p>
                {item.modalPrice ? (
                  <p className="font-semibold text-[#2E8B57]">
                    {item.crop}: ₹{item.modalPrice}/qtl (Demo)
                  </p>
                ) : null}
              </div>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  );
}
