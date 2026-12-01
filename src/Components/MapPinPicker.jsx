import { useEffect, useRef } from 'react';

// نقطة بداية احتياطية (الخرطوم / أم درمان) في حال لم تتوفر قراءة GPS دقيقة
const FALLBACK_CENTER = [15.5007, 32.5599];

export default function MapPinPicker({ location, onChangeLocation }) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerInstanceRef = useRef(null);
  const onChangeRef = useRef(onChangeLocation);

  useEffect(() => {
    onChangeRef.current = onChangeLocation;
  }, [onChangeLocation]);

  useEffect(() => {
    if (!mapContainerRef.current || !window.L || mapInstanceRef.current) return;

    const initialPoint =
      location && typeof location.lat === 'number' && typeof location.lng === 'number'
        ? [location.lat, location.lng]
        : FALLBACK_CENTER;

    const map = window.L.map(mapContainerRef.current, {
      center: initialPoint,
      zoom: location ? 16 : 12,
    });

    window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 19,
    }).addTo(map);

    const marker = window.L.marker(initialPoint, {
      draggable: true,
    }).addTo(map);

    // تحديث الإحداثيات فور انتهاء سحب الدبوس
    marker.on('dragend', () => {
      const { lat, lng } = marker.getLatLng();
      onChangeRef.current({
        lat,
        lng,
        accuracy: null,
        source: 'user_dragged_pin',
      });
    });

    // السماح أيضاً بالنقر على الخريطة لنقل الدبوس مباشرة
    map.on('click', (e) => {
      const { lat, lng } = e.latlng;
      marker.setLatLng([lat, lng]);
      onChangeRef.current({
        lat,
        lng,
        accuracy: null,
        source: 'user_clicked_map',
      });
    });

    mapInstanceRef.current = map;
    markerInstanceRef.current = marker;

    setTimeout(() => {
      map.invalidateSize();
    }, 120);

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      markerInstanceRef.current = null;
    };
  }, []);

  // تحريك الدبوس والخريطة عند تغيّر الإحداثيات (مثلاً بعد التقاط الموقع الأولي)
  useEffect(() => {
    if (
      !location ||
      typeof location.lat !== 'number' ||
      typeof location.lng !== 'number' ||
      !mapInstanceRef.current ||
      !markerInstanceRef.current
    ) {
      return;
    }

    const nextPoint = [location.lat, location.lng];
    markerInstanceRef.current.setLatLng(nextPoint);
    mapInstanceRef.current.setView(nextPoint, Math.max(mapInstanceRef.current.getZoom(), 16), {
      animate: true,
    });
  }, [location?.lat, location?.lng]);

  return (
    <div className="space-y-2">
      <div
        ref={mapContainerRef}
        className="z-0 h-64 w-full overflow-hidden rounded-xl border border-border-subtle"
      />
      <p className="text-[11px] font-medium text-ink-muted">
        حرّك الدبوس إلى موقعك الفعلي بدقة ثم اضغط «تأكيد وإرسال الطلب».
      </p>
    </div>
  );
}