"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type MapReport = {
  id: number;
  type: string;
  location: string;
  kind: "presence" | "barrier" | "crowd" | "force" | "clear";
  latitude: number;
  longitude: number;
};

type Coordinates = {
  lat: number;
  lng: number;
};

type LiveGoogleMapProps = {
  reports: MapReport[];
  activeId: number;
  onSelect: (id: number) => void;
};

declare global {
  interface Window {
    google?: any;
    __reportAThullaGoogleMapsReady?: () => void;
  }
}

let mapsLoader: Promise<any> | null = null;

function loadGoogleMaps(apiKey: string): Promise<any> {
  if (window.google?.maps) return Promise.resolve(window.google);
  if (mapsLoader) return mapsLoader;

  mapsLoader = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    window.__reportAThullaGoogleMapsReady = () => resolve(window.google);
    script.src =
      "https://maps.googleapis.com/maps/api/js" +
      `?key=${encodeURIComponent(apiKey)}` +
      "&v=weekly&libraries=marker&loading=async" +
      "&callback=__reportAThullaGoogleMapsReady";
    script.async = true;
    script.onerror = () => reject(new Error("Google Maps failed to load"));
    document.head.appendChild(script);
  });

  return mapsLoader;
}

export function LiveGoogleMap({
  reports,
  activeId,
  onSelect,
}: LiveGoogleMapProps) {
  const mapElement = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<any>(null);
  const userMarker = useRef<any>(null);
  const reportMarkers = useRef<any[]>([]);
  const watchId = useRef<number | null>(null);

  const defaultCentre = useMemo<Coordinates>(
    () => ({ lat: 28.6139, lng: 77.209 }),
    [],
  );
  const [centre, setCentre] = useState<Coordinates>(defaultCentre);
  const [zoom, setZoom] = useState(13);
  const [apiKey, setApiKey] = useState("");
  const [apiState, setApiState] = useState<
    "checking" | "loading" | "ready" | "fallback" | "error"
  >("checking");
  const [locationState, setLocationState] = useState<
    "idle" | "locating" | "following" | "denied" | "unavailable"
  >("idle");
  const [accuracy, setAccuracy] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/maps-config", { credentials: "same-origin" })
      .then((response) => response.json())
      .then((config: { apiKey?: string | null }) => {
        if (cancelled) return;
        if (config.apiKey) {
          setApiKey(config.apiKey);
          setApiState("loading");
        } else {
          setApiState("fallback");
        }
      })
      .catch(() => {
        if (!cancelled) setApiState("fallback");
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!apiKey || !mapElement.current) return;
    let cancelled = false;

    loadGoogleMaps(apiKey)
      .then((google) => {
        if (cancelled || !mapElement.current) return;
        mapInstance.current = new google.maps.Map(mapElement.current, {
          center: centre,
          zoom,
          mapId: "DEMO_MAP_ID",
          disableDefaultUI: true,
          clickableIcons: false,
          gestureHandling: "greedy",
          backgroundColor: "#d8d2c3",
        });
        setApiState("ready");
      })
      .catch(() => {
        if (!cancelled) setApiState("error");
      });

    return () => {
      cancelled = true;
    };
  }, [apiKey]);

  useEffect(() => {
    if (!mapInstance.current || !window.google?.maps || apiState !== "ready") {
      return;
    }

    reportMarkers.current.forEach((marker) => {
      marker.map = null;
    });
    reportMarkers.current = reports.map((report) => {
      const markerContent = document.createElement("div");
      markerContent.className = `gm-report-marker ${report.kind} ${
        activeId === report.id ? "active" : ""
      }`;
      markerContent.textContent =
        report.kind === "clear" ? "✓" : report.kind === "barrier" ? "///" : "P";
      markerContent.setAttribute(
        "aria-label",
        `${report.type} at ${report.location}`,
      );

      const marker = new window.google.maps.marker.AdvancedMarkerElement({
        map: mapInstance.current,
        position: { lat: report.latitude, lng: report.longitude },
        title: `${report.type} — ${report.location}`,
        content: markerContent,
        zIndex: activeId === report.id ? 10 : 2,
      });
      marker.addListener("click", () => onSelect(report.id));
      return marker;
    });
  }, [activeId, apiState, onSelect, reports]);

  useEffect(() => {
    if (!mapInstance.current || apiState !== "ready") return;
    mapInstance.current.panTo(centre);
    mapInstance.current.setZoom(zoom);

    if (locationState === "following" && window.google?.maps) {
      const markerContent = document.createElement("div");
      markerContent.className = "gm-user-marker";
      markerContent.textContent = "YOU";

      if (userMarker.current) {
        userMarker.current.position = centre;
      } else {
        userMarker.current =
          new window.google.maps.marker.AdvancedMarkerElement({
            map: mapInstance.current,
            position: centre,
            title: "Your approximate live location",
            content: markerContent,
            zIndex: 20,
          });
      }
    }
  }, [apiState, centre, locationState, zoom]);

  useEffect(
    () => () => {
      if (watchId.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchId.current);
      }
    },
    [],
  );

  const beginFollowing = () => {
    if (!navigator.geolocation) {
      setLocationState("unavailable");
      return;
    }

    setLocationState("locating");
    watchId.current = navigator.geolocation.watchPosition(
      (position) => {
        setCentre({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setAccuracy(Math.round(position.coords.accuracy));
        setZoom(15);
        setLocationState("following");
      },
      () => setLocationState("denied"),
      {
        enableHighAccuracy: true,
        maximumAge: 10_000,
        timeout: 15_000,
      },
    );
  };

  const stopFollowing = () => {
    if (watchId.current !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchId.current);
      watchId.current = null;
    }
    setLocationState("idle");
    setAccuracy(null);
  };

  const zoomMap = (direction: 1 | -1) => {
    setZoom((current) => Math.max(3, Math.min(20, current + direction)));
  };

  const fallbackUrl =
    "https://www.google.com/maps" +
    `?q=${centre.lat},${centre.lng}&z=${zoom}&output=embed`;

  return (
    <div className="google-map-stage">
      {apiState === "ready" || apiState === "loading" ? (
        <div ref={mapElement} className="google-map-canvas" />
      ) : (
        <iframe
          className="google-map-fallback"
          src={fallbackUrl}
          title="Google map centred on your selected location"
          loading="eager"
          referrerPolicy="no-referrer-when-downgrade"
        />
      )}

      {(apiState === "checking" || apiState === "loading") && (
        <div className="map-loading-note">LOADING GOOGLE MAP…</div>
      )}

      {(apiState === "fallback" || apiState === "error") && (
        <div className="map-api-note">
          <strong>GOOGLE MAP PREVIEW</strong>
          <span>Live API markers activate when the Maps browser key is configured.</span>
        </div>
      )}

      <div className="live-map-controls">
        <button
          type="button"
          onClick={() => zoomMap(1)}
          aria-label="Zoom map in"
        >
          +
        </button>
        <button
          type="button"
          onClick={() => zoomMap(-1)}
          aria-label="Zoom map out"
        >
          −
        </button>
        <button
          className={`follow-location ${
            locationState === "following" ? "following" : ""
          }`}
          type="button"
          onClick={
            locationState === "following" ? stopFollowing : beginFollowing
          }
        >
          <span>◎</span>
          {locationState === "locating"
            ? "LOCATING…"
            : locationState === "following"
              ? "STOP FOLLOWING"
              : "USE MY LOCATION"}
        </button>
        <small>
          {locationState === "following"
            ? `LIVE · APPROX. ${accuracy ?? "—"}M ACCURACY`
            : locationState === "denied"
              ? "LOCATION PERMISSION WAS NOT GRANTED"
              : locationState === "unavailable"
                ? "GEOLOCATION IS UNAVAILABLE"
                : "LOCATION SHARING IS OFF"}
        </small>
      </div>
    </div>
  );
}
