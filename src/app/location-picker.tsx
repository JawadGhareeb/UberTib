import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import { Button, Typography, Button as NavigationHeroButton } from 'heroui-native';
import { createElement, lazy, Suspense, useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import { ActivityIndicator, Platform, TurboModuleRegistry, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';



import { usePreferredLocation } from '@/shared/state/preferred-location-provider';


import { useAppTheme } from '@/shared/theme/use-app-theme';
import { AppIcon, AppText } from '@/shared/components/ui';
import { getThemeColors, type ThemeScheme } from '@/shared/theme';
import type { WebViewMessageEvent } from 'react-native-webview';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

interface Coordinate {
  latitude: number;
  longitude: number;
}

interface ProfileLocationMapProps {
  coordinate: Coordinate;
  onChange: (coordinate: Coordinate) => void;
  onInteractiveChange?: (available: boolean) => void;
  /** Increment only on explicit device-location recenter, not map panning. */
  recenterToken?: number;
}

interface ProfileLocationMapFallbackProps extends ProfileLocationMapProps {
  description: string;
}

function ProfileLocationMapFallback({
  description,
}: ProfileLocationMapFallbackProps) {
  return (
    <View className="flex-1 items-center justify-center bg-surface-subtle p-6">
      <View className="h-16 w-16 items-center justify-center rounded-full bg-action-subtle">
        <AppIcon
          name={{ ios: 'mappin', android: 'location_on', web: 'location_on' }}
          size={28}
          tone="action"
        />
      </View>
      <AppText className="mt-3" variant="body-strong">
        معاينة الموقع
      </AppText>
      <AppText align="center" className="mt-1 text-content-secondary" variant="caption">
        {description}
      </AppText>
    </View>
  );
}

const MAP_MESSAGE = 'upertib-location-picker';

function createMapDocument(latitude: number, longitude: number, scheme: ThemeScheme): string {
  const colors = getThemeColors(scheme);
  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1,user-scalable=no" />
<link href="https://unpkg.com/maplibre-gl@5.15.0/dist/maplibre-gl.css" rel="stylesheet" />
<style>
html,body,#map { margin:0; padding:0; width:100%; height:100%; overflow:hidden; }
body { font-family:system-ui,sans-serif; background:${colors.surface.subtle}; }
.maplibregl-control-container { direction:ltr; }
#unavailable { display:none; position:absolute; inset:0; place-items:center;
  text-align:center; padding:20px; color:${colors.text.primary}; background:${colors.surface.subtle}; }
</style>
</head>
<body>
<div id="map"></div>
<div id="unavailable">تعذّر تحميل الخريطة، تحقق من الاتصال بالإنترنت.</div>
<script src="https://unpkg.com/maplibre-gl@5.15.0/dist/maplibre-gl.js"></script>
<script>
(function () {
  const start = [${longitude}, ${latitude}];
  const unavailable = document.getElementById('unavailable');
  if (!window.maplibregl) { unavailable.style.display = 'grid'; parent.postMessage({type:'${MAP_MESSAGE}', ready:false}, '*'); return; }
  try {
    const map = new maplibregl.Map({
      container: 'map',
      style: 'https://tiles.openfreemap.org/styles/${scheme === 'dark' ? 'dark' : 'liberty'}',
      center: start, zoom: 13.5,
      attributionControl: true,
    });
    window.addEventListener('message', (event) => {
      if (event.source !== parent || event.data?.type !== '${MAP_MESSAGE}') return;
      const point = event.data.recenter;
      if (Array.isArray(point) && point.length === 2 &&
          Number.isFinite(point[0]) && Number.isFinite(point[1]) &&
          Math.abs(point[0]) <= 180 && Math.abs(point[1]) <= 90) {
        map.easeTo({center: point, duration: 350});
      }
    });
    map.addControl(new maplibregl.NavigationControl({showCompass:false}), 'bottom-left');
    map.on('load', () => parent.postMessage({type:'${MAP_MESSAGE}', ready:true}, '*'));
    // The pin stays fixed on screen while the user moves the map underneath it.
    const pin = document.createElement('div');
    pin.style.cssText = 'position:absolute;left:50%;top:50%;transform:translate(-50%,-100%);pointer-events:none;z-index:2;font-size:35px;color:${colors.action.primary};text-shadow:0 1px 4px ${colors.surface.default};';
    pin.textContent = '📍';
    document.body.appendChild(pin);
    function notifyCenter() {
      const center = map.getCenter();
      const lat = Number(center.lat), lon = Number(center.lng);
      if (!Number.isFinite(lat) || !Number.isFinite(lon)) return;
      parent.postMessage({type:'${MAP_MESSAGE}', latitude:lat, longitude:lon}, '*');
    }
    map.on('dragend', notifyCenter);
    map.on('zoomend', (event) => { if (event.originalEvent) notifyCenter(); });
    map.on('click', (event) => {
      map.easeTo({center:event.lngLat, duration:220});
      const lat = Number(event.lngLat.lat), lon = Number(event.lngLat.lng);
      if (Number.isFinite(lat) && Number.isFinite(lon))
        parent.postMessage({type:'${MAP_MESSAGE}', latitude:lat, longitude:lon}, '*');
    });
    map.on('error', () => {  });
  } catch {
    unavailable.style.display = 'grid';
    parent.postMessage({type:'${MAP_MESSAGE}', ready:false}, '*');
  }
}());
</script>
</body></html>`;
}

function WebProfileLocationMap({
  coordinate,
  onChange,
  onInteractiveChange,
  recenterToken = 0,
}: ProfileLocationMapProps) {
  const { scheme } = useAppTheme();
  const [initialCoordinate] = useState(() => coordinate);
  const mapDocument = useMemo(
    () => createMapDocument(initialCoordinate.latitude, initialCoordinate.longitude, scheme),
    [initialCoordinate, scheme],
  );
  const onChangeRef = useRef(onChange);
  const coordinateRef = useRef(coordinate);
  const onInteractiveChangeRef = useRef(onInteractiveChange);
  const frameRef = useRef<HTMLIFrameElement | null>(null);
  useEffect(() => {
    onChangeRef.current = onChange;
    onInteractiveChangeRef.current = onInteractiveChange;
    coordinateRef.current = coordinate;
  }, [onChange, onInteractiveChange, coordinate]);

  useEffect(() => {
    const receive = (event: MessageEvent) => {
      if (!frameRef.current || event.source !== frameRef.current.contentWindow) return;
      const value = event.data as {
        type?: string;
        latitude?: number;
        longitude?: number;
        ready?: boolean;
      } | null;
      if (value?.type === MAP_MESSAGE && typeof value.ready === 'boolean') {
        onInteractiveChangeRef.current?.(value.ready);
        if (value.ready) {
          const point = coordinateRef.current;
          frameRef.current.contentWindow?.postMessage(
            {
              type: MAP_MESSAGE,
              recenter: [point.longitude, point.latitude],
            },
            '*',
          );
        }
        return;
      }
      if (
        value?.type !== MAP_MESSAGE ||
        typeof value.latitude !== 'number' ||
        typeof value.longitude !== 'number' ||
        !Number.isFinite(value.latitude) ||
        !Number.isFinite(value.longitude) ||
        Math.abs(value.latitude) > 90 ||
        Math.abs(value.longitude) > 180
      )
        return;
      onChangeRef.current({ latitude: value.latitude, longitude: value.longitude });
    };
    window.addEventListener('message', receive);
    return () => window.removeEventListener('message', receive);
  }, []);

  useEffect(() => {
    if (recenterToken < 1) return;
    const point = coordinateRef.current;
    frameRef.current?.contentWindow?.postMessage(
      {
        type: MAP_MESSAGE,
        recenter: [point.longitude, point.latitude],
      },
      '*',
    );
  }, [recenterToken]);

  return (
    <View className="flex-1 bg-surface-subtle">
      {createElement('iframe', {
        ref: frameRef,
        key: scheme,
        title: 'خريطة تحديد الموقع',
        srcDoc: mapDocument,
        sandbox: 'allow-scripts',
        style: { width: '100%', height: '100%', border: 0 },
      })}
    </View>
  );
}

const hasMapLibreNativeModules = Platform.OS !== 'web' && TurboModuleRegistry.get('MLRNCameraModule') !== null && TurboModuleRegistry.get('MLRNMapViewModule') !== null;

const NativeMap = Platform.OS !== 'web' ? lazy(async () => {
  const { Camera, Map } = await import('@maplibre/maplibre-react-native');
type LngLat = [longitude: number, latitude: number];

const OPEN_FREE_MAP_LIGHT_STYLE = 'https://tiles.openfreemap.org/styles/liberty';

const OPEN_FREE_MAP_DARK_STYLE = 'https://tiles.openfreemap.org/styles/dark';

function isLngLat(value: unknown): value is LngLat {
  return Array.isArray(value) && value.length === 2 &&
    typeof value[0] === 'number' && Number.isFinite(value[0]) && Math.abs(value[0]) <= 180 &&
    typeof value[1] === 'number' && Number.isFinite(value[1]) && Math.abs(value[1]) <= 90;
}

function fromLngLat([longitude, latitude]: LngLat): Coordinate {
  return { latitude, longitude };
}

function MapLibreProfileLocationMap({ coordinate, onChange, onInteractiveChange, recenterToken = 0 }: ProfileLocationMapProps) {
  const { scheme } = useAppTheme();
  const cameraRef = useRef<ComponentRef<typeof Camera>>(null);
  const mapStyle = scheme === 'dark' ? OPEN_FREE_MAP_DARK_STYLE : OPEN_FREE_MAP_LIGHT_STYLE;

  const latestCoordinate = useRef(coordinate);
  useEffect(() => { latestCoordinate.current = coordinate; }, [coordinate]);
  useEffect(() => {
    if (recenterToken > 0) {
      const point = latestCoordinate.current;
      cameraRef.current?.easeTo({ center: [point.longitude, point.latitude], duration: 350 });
    }
  }, [recenterToken]);

  return (
    <View className="flex-1">
      <Map
        androidView="texture"
        attribution
        attributionPosition={{ bottom: 8, left: 8 }}
        compass={false}
        dragPan
        touchZoom
        doubleTapZoom
        touchRotate={false}
        touchPitch={false}
        mapStyle={mapStyle}
        onDidFinishLoadingMap={() => {
          onInteractiveChange?.(true);
          if (recenterToken > 0) {
            cameraRef.current?.easeTo({ center: [coordinate.longitude, coordinate.latitude], duration: 350 });
          }
        }}
        onDidFailLoadingMap={() => onInteractiveChange?.(false)}
        onRegionDidChange={(event) => {
          const { center, userInteraction } = event.nativeEvent;
          if (userInteraction && isLngLat(center)) onChange(fromLngLat(center));
        }}
        onPress={(event) => {
          const point = event.nativeEvent.lngLat;
          if (!isLngLat(point)) return;
          onChange(fromLngLat(point));
          cameraRef.current?.easeTo({ center: point, duration: 220 });
        }}
        style={{ flex: 1 }}
      >
        <Camera
          ref={cameraRef}
          initialViewState={{
            center: [coordinate.longitude, coordinate.latitude],
            zoom: 15,
          }}
        />
      </Map>

      <View
        accessibilityElementsHidden
        className="absolute inset-0 items-center justify-center"
        importantForAccessibility="no-hide-descendants"
        pointerEvents="none"
      >
        <View className="items-center" style={{ transform: [{ translateY: -30 }] }}>
          <View className="h-12 w-12 items-center justify-center rounded-full border-[3px] border-action-primary bg-surface-default">
            <AppIcon
              name={{ ios: 'mappin', android: 'location_on', web: 'location_on' }}
              size={25}
              tone="action"
            />
          </View>
          <View className="h-3 w-[3px] rounded-full bg-action-primary" />
        </View>
      </View>
    </View>
  );
}
  return { default: MapLibreProfileLocationMap };
}) : null;

const WebViewMap = Platform.OS !== 'web' ? lazy(async () => {
  const { default: WebView } = await import('react-native-webview');
function validPoint(value: Coordinate): boolean {
  return (
    Number.isFinite(value.latitude) &&
    Number.isFinite(value.longitude) &&
    Math.abs(value.latitude) <= 90 &&
    Math.abs(value.longitude) <= 180
  );
}

const MAP_DOCUMENT =
  '<!doctype html>\n<html lang="ar" dir="rtl">\n<head>\n<meta charset="utf-8" />\n<meta name="viewport" content="width=device-width, initial-scale=1, user-scalable=no"/>\n<link rel="stylesheet" href="https://unpkg.com/maplibre-gl@5.15.0/dist/maplibre-gl.css"/>\n<style>\n*{box-sizing:border-box}\nhtml,body,#map{height:100%;width:100%;margin:0;padding:0;overflow:hidden}\nbody{background:#f3f6f5;font-family:system-ui,sans-serif}\n#status{position:absolute;inset:0;z-index:3;display:flex;align-items:center;justify-content:center;text-align:center;padding:20px;color:#444;font-size:13px;background:#f3f6f5;line-height:1.8}\n#pin{pointer-events:none;position:absolute;left:50%;top:50%;z-index:2;transform:translate(-50%,-100%);filter:drop-shadow(0 3px 4px #3334)}\n.maplibregl-control-container{direction:ltr}\n</style></head>\n<body><div id="map"></div>\n<div id="status">جاري تحميل الخريطة…</div>\n<div id="pin" aria-hidden="true"><svg width="42" height="54" viewBox="0 0 42 54">\n<path d="M21 2C10 2 2 11 2 22c0 15 19 30 19 30s19-15 19-30C40 11 32 2 21 2Z" fill="#00CDAA" stroke="white" stroke-width="3"/>\n<circle cx="21" cy="22" r="7.5" fill="#fff"/></svg></div>\n<script>\n(function(){\n const status=document.getElementById(\'status\');\n const send=data=>window.ReactNativeWebView?.postMessage(JSON.stringify(data));\n let initialized=false;\n const fail=()=>{\n  status.textContent=\'ما قدرنا نحمّل الخريطة. تأكد من اتصال الإنترنت وحاول مجدداً.\';\n  status.style.display=\'flex\';\n  send({type:\'ready\',value:false});\n };\n window.__onMapScriptError=fail;\n window.__createMap=()=>{\n  if(!window.maplibregl){fail();return;}\n  try{\n   const map=new maplibregl.Map({\n     container:\'map\',\n     style:\'https://tiles.openfreemap.org/styles/liberty\',\n     center:[__LONGITUDE__, __LATITUDE__],zoom:14,\n     attributionControl:true,\n   });\n   map.addControl(new maplibregl.NavigationControl({showCompass:false}),\'bottom-left\');\n   map.on(\'load\',()=>{initialized=true;status.style.display=\'none\';send({type:\'ready\',value:true});});\n   const selectedPoint=point=>{\n     if(initialized&&Number.isFinite(point.lng)&&Number.isFinite(point.lat))\n       send({type:\'selected\',latitude:point.lat,longitude:point.lng});\n   };\n   map.on(\'dragend\',()=>selectedPoint(map.getCenter()));\n   map.on(\'zoomend\',event=>{if(event.originalEvent)selectedPoint(map.getCenter());});\n   map.on(\'click\',event=>{map.easeTo({center:event.lngLat,duration:250});selectedPoint(event.lngLat);});\n   window.__upertibRecenter=(lon,lat)=>{\n     if(!Number.isFinite(lon)||!Number.isFinite(lat)||Math.abs(lon)>180||Math.abs(lat)>90)return;\n     map.easeTo({center:[lon,lat],duration:400,zoom:Math.max(map.getZoom(),14)});\n   };\n   window.setTimeout(()=>{if(!initialized)fail();},18000);\n  }catch(_){fail();}\n };\n})();\n</script>\n<script src="https://unpkg.com/maplibre-gl@5.15.0/dist/maplibre-gl.js" onload="window.__createMap()" onerror="window.__onMapScriptError()"></script>\n</body></html>';

function documentFor(initial: Coordinate, scheme: ThemeScheme): string {
  const colors = getThemeColors(scheme);
  const latitude = validPoint(initial) ? initial.latitude : 36.2021;
  const longitude = validPoint(initial) ? initial.longitude : 37.1343;
  return MAP_DOCUMENT.replace('__LATITUDE__', String(latitude))
    .replace('__LONGITUDE__', String(longitude))
    .replaceAll('#f3f6f5', colors.surface.subtle)
    .replace('color:#444', 'color:' + colors.text.primary)
    .replace('styles/liberty', 'styles/' + (scheme === 'dark' ? 'dark' : 'liberty'))
    .replace('#00CDAA', colors.action.primary);
}

function WebViewProfileLocationMap({
  coordinate,
  onChange,
  onInteractiveChange,
  recenterToken = 0,
}: ProfileLocationMapProps) {
  const { scheme, colors } = useAppTheme();
  const view = useRef<ComponentRef<typeof WebView>>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');
  const ready = status === 'ready';
  const [initialCoordinate] = useState(() => coordinate);
  const document = useMemo(
    () => documentFor(initialCoordinate, scheme),
    [initialCoordinate, scheme],
  );
  const latest = useRef(coordinate);
  const changeHandler = useRef(onChange);
  const availabilityHandler = useRef(onInteractiveChange);

  useEffect(() => {
    latest.current = coordinate;
    changeHandler.current = onChange;
    availabilityHandler.current = onInteractiveChange;
  }, [coordinate, onChange, onInteractiveChange]);

  useEffect(() => {
    if (recenterToken === 0 || !ready) return;
    const point = latest.current;
    if (!validPoint(point)) return;
    view.current?.injectJavaScript(
      'window.__upertibRecenter?.(' + point.longitude + ',' + point.latitude + ');true;',
    );
  }, [recenterToken, ready]);

  const message = (event: WebViewMessageEvent) => {
    let payload: {
      type?: string;
      value?: boolean;
      latitude?: number;
      longitude?: number;
    };
    try {
      payload = JSON.parse(event.nativeEvent.data) as typeof payload;
    } catch {
      return;
    }

    if (payload.type === 'ready' && typeof payload.value === 'boolean') {
      setStatus(payload.value ? 'ready' : 'failed');
      availabilityHandler.current?.(payload.value);
      return;
    }
    if (
      payload.type === 'selected' &&
      typeof payload.latitude === 'number' &&
      typeof payload.longitude === 'number'
    ) {
      const point = { latitude: payload.latitude, longitude: payload.longitude };
      if (validPoint(point)) changeHandler.current(point);
    }
  };

  return (
    <View className="flex-1 bg-surface-subtle" style={{ flex: 1 }}>
      <WebView
        key={scheme}
        ref={view}
        source={{ html: document, baseUrl: 'https://tiles.openfreemap.org/' }}
        originWhitelist={['*']}
        javaScriptEnabled
        domStorageEnabled={false}
        onMessage={message}
        onError={() => {
          setStatus('failed');
          availabilityHandler.current?.(false);
        }}
        onLoadStart={() => {
          setStatus('loading');
          availabilityHandler.current?.(false);
        }}
        style={{ flex: 1, backgroundColor: colors.surface.subtle }}
        scrollEnabled={false}
      />
      {status === 'loading' ? (
        <View
          pointerEvents="none"
          className="absolute inset-0 items-center justify-center bg-surface-subtle"
        >
          <ActivityIndicator size="large" accessibilityLabel="جاري تحميل الخريطة" />
        </View>
      ) : status === 'failed' ? (
        <View className="absolute inset-0 items-center justify-center gap-4 bg-surface-subtle px-6">
          <Typography.Paragraph
            className="font-ui-medium text-text-secondary"
            style={{ textAlign: 'center', writingDirection: 'rtl' }}
          >
            تعذّر تحميل الخريطة. تأكد من اتصال الإنترنت ثم أعد المحاولة.
          </Typography.Paragraph>
          <Button
            variant="outline"
            size="lg"
            className="rounded-form-field"
            onPress={() => {
              setStatus('loading');
              view.current?.reload();
            }}
          >
            <Button.Label className="font-ui-semibold">إعادة تحميل الخريطة</Button.Label>
          </Button>
        </View>
      ) : null}
    </View>
  );
}
  return { default: WebViewProfileLocationMap };
}) : null;

function ProfileLocationMap(props: ProfileLocationMapProps) {
  if (Platform.OS === 'web') return <WebProfileLocationMap {...props} />;
  const MapComponent = hasMapLibreNativeModules ? NativeMap : WebViewMap;
  if (!MapComponent) return <ProfileLocationMapFallback {...props} description="الخريطة التفاعلية متاحة داخل نسخة الهاتف التي تدعم الخرائط." />;
  return (
    <Suspense fallback={<View className="flex-1 items-center justify-center bg-surface-subtle"><ActivityIndicator accessibilityLabel="جاري تحميل الخريطة" size="large" /></View>}>
      <MapComponent {...props} />
    </Suspense>
  );
}



function AuthBackButton({
  onPress,
  label = 'رجوع',
}: {
  onPress: () => void;
  label?: string;
}) {
  const { colors } = useAppTheme();
  return (
    <NavigationHeroButton
      variant="ghost"
      size="sm"
      className="h-11 w-11 items-center justify-center rounded-[13px] bg-action-subtle p-0"
      onPress={onPress}
      accessibilityLabel={label}
    >
      <OutlineIcon name="arrow-right" size={24} color={colors.action.primary} />
    </NavigationHeroButton>
  );
}


type OutlineIconName =
  | 'user-round'
  | 'mars'
  | 'venus'
  | 'calendar-days'
  | 'camera'
  | 'images'
  | 'file'
  | 'pencil'
  | 'arrow-right'
  | 'map-pin';

function OutlineIcon({
  name,
  size = 24,
  color = 'currentColor',
  strokeWidth = 2,
}: {
  name: OutlineIconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
}) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {name === 'user-round' ? (
        <>
          <Circle cx={12} cy={8} r={5} />
          <Path d="M20 21a8 8 0 0 0-16 0" />
        </>
      ) : name === 'mars' ? (
        <>
          <Path d="M16 3h5v5" />
          <Path d="m21 3-6.75 6.75" />
          <Circle cx={10} cy={14} r={6} />
        </>
      ) : name === 'venus' ? (
        <>
          <Path d="M12 15v7" />
          <Path d="M9 19h6" />
          <Circle cx={12} cy={9} r={6} />
        </>
      ) : name === 'calendar-days' ? (
        <>
          <Rect x={3} y={3} width={18} height={18} rx={2} />
          <Path d="M8 2v4M16 2v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01" />
        </>
      ) : name === 'arrow-right' ? (
        <Path d="M5 12h14m-7-7 7 7-7 7" />
      ) : name === 'map-pin' ? (
        <>
          <Path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
          <Circle cx={12} cy={10} r={2} />
        </>
      ) : name === 'camera' ? (
        <>
          <Path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z" />
          <Circle cx={12} cy={13} r={3} />
        </>
      ) : name === 'images' ? (
        <>
          <Rect x={8} y={8} width={13} height={13} rx={2} />
          <Path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" />
          <Circle cx={15} cy={13} r={1} />
          <Path d="m9 20 4-4 2 2 2-2 4 4" />
        </>
      ) : name === 'file' ? (
        <>
          <Path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <Path d="M14 2v6h6M8 13h8M8 17h8" />
        </>
      ) : (
        <>
          <Path d="m16 5 3 3M4 20l4.5-1 11-11a2.1 2.1 0 0 0-3-3l-11 11z" />
        </>
      )}
    </Svg>
  );
}


type DeviceLocationResult =
  { ok: true; coordinate: Coordinate } | { ok: false; message: string };

const MAX_LOCATION_AGE_MS = 20_000;
const MAX_LOCATION_ACCURACY_METERS = 2_000;

function usable(coords: Location.LocationObjectCoords): boolean {
  return (
    Number.isFinite(coords.latitude) &&
    Math.abs(coords.latitude) <= 90 &&
    Number.isFinite(coords.longitude) &&
    Math.abs(coords.longitude) <= 180 &&
    (coords.accuracy === null || coords.accuracy <= MAX_LOCATION_ACCURACY_METERS)
  );
}

/**
 * Real device GPS, requested only by a user action. Never substitute a
 * static city point or neighbourhood when GPS is denied/unavailable.
 */
async function getDevelopmentDeviceLocation(): Promise<DeviceLocationResult> {
  try {
    if (!(await Location.hasServicesEnabledAsync())) {
      return { ok: false, message: 'فعّل خدمة الموقع (GPS) بالجهاز وحاول مرة ثانية.' };
    }

    let permission = await Location.getForegroundPermissionsAsync();
    if (!permission.granted && permission.canAskAgain) {
      permission = await Location.requestForegroundPermissionsAsync();
    }
    if (!permission.granted) {
      return { ok: false, message: 'اسمح للتطبيق باستخدام الموقع من إعدادات الجهاز.' };
    }

    const lastKnown = await Location.getLastKnownPositionAsync({
      maxAge: MAX_LOCATION_AGE_MS,
      requiredAccuracy: MAX_LOCATION_ACCURACY_METERS,
    });
    if (lastKnown && usable(lastKnown.coords)) {
      return {
        ok: true,
        coordinate: {
          latitude: lastKnown.coords.latitude,
          longitude: lastKnown.coords.longitude,
        },
      };
    }

    const current = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });
    if (!usable(current.coords)) {
      return { ok: false, message: 'دقة الموقع منخفضة. افتح GPS وحاول مرة ثانية.' };
    }
    return {
      ok: true,
      coordinate: { latitude: current.coords.latitude, longitude: current.coords.longitude },
    };
  } catch {
    return {
      ok: false,
      message: 'ما قدرنا نحدد موقع الجهاز. تأكد من صلاحية الموقع أو أعد تشغيل نسخة التطوير.',
    };
  }
}

interface OSMAddress {
  city?: string;
  town?: string;
  village?: string;
  municipality?: string;
  county?: string;
  suburb?: string;
  neighbourhood?: string;
  quarter?: string;
  residential?: string;
  city_district?: string;
  state?: string;
  region?: string;
  road?: string;
}

interface ReverseResult {
  address?: OSMAddress;
  display_name?: string;
}

function distinctNonEmpty(items: (string | undefined)[]): string[] {
  const seen = new Set<string>();
  return items
    .map((item) => item?.trim() ?? '')
    .filter((item) => {
      if (!item || seen.has(item)) return false;
      seen.add(item);
      return true;
    });
}

/**
 * Nominatim is used only for explicit user-selected coordinates (one request on confirmation).
 * Configure EXPO_PUBLIC_REVERSE_GEOCODE_URL to route requests through a production geocoder
 * when traffic grows; the public server is not suitable for bulk/automatic requests.
 */
async function reverseGeocodeArabic(
  coordinate: Coordinate,
  signal?: AbortSignal,
): Promise<string> {
  const override = process.env.EXPO_PUBLIC_REVERSE_GEOCODE_URL?.trim();
  const baseUrl = override || 'https://nominatim.openstreetmap.org/reverse';
  const url = new URL(baseUrl);
  url.searchParams.set('lat', String(coordinate.latitude));
  url.searchParams.set('lon', String(coordinate.longitude));
  url.searchParams.set('format', 'jsonv2');
  url.searchParams.set('addressdetails', '1');
  url.searchParams.set('zoom', '17');
  url.searchParams.set('accept-language', 'ar');

  const headers: Record<string, string> = {
    Accept: 'application/json',
    'Accept-Language': 'ar',
  };
  if (Platform.OS !== 'web') {
    headers['User-Agent'] = 'UperTib-Mobile/1.0 (https://github.com/UperTip/upertip-mobile)';
  }
  const response = await fetch(url.toString(), { signal, headers });
  if (!response.ok) throw new Error('تعذر معرفة عنوان الموقع حالياً.');
  const data = (await response.json()) as ReverseResult;
  const address = data.address;

  const area =
    address?.neighbourhood ||
    address?.suburb ||
    address?.quarter ||
    address?.residential ||
    address?.city_district;
  const city =
    address?.city ||
    address?.town ||
    address?.village ||
    address?.municipality ||
    address?.county ||
    address?.state ||
    address?.region;
  const parts = distinctNonEmpty([city, area]);

  // Don't claim a fabricated city/neighborhood if map data is missing.
  if (!parts.length) throw new Error('لم نجد اسم هذه المنطقة. اكتب اسمها بالعربي.');
  return parts.join(' · ');
}

const DEFAULT_CENTER: Coordinate = { latitude: 36.2021, longitude: 37.1343 };

function validCoordinate(value: Coordinate) {
  return (
    Number.isFinite(value.latitude) &&
    Number.isFinite(value.longitude) &&
    Math.abs(value.latitude) <= 90 &&
    Math.abs(value.longitude) <= 180
  );
}

export default function LocationPickerScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { location, setLocation } = usePreferredLocation();
  const [coordinate, setCoordinate] = useState<Coordinate>(location?.coordinate ?? DEFAULT_CENTER);
  const [selection, setSelection] = useState<{
    label?: string;
    source: 'saved' | 'gps' | 'map';
  } | null>(location ? { label: location.label, source: 'saved' } : null);
  const [mapReady, setMapReady] = useState(false);
  const [locating, setLocating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [recenterToken, setRecenterToken] = useState(0);
  const mounted = useRef(true);

  // Ask for location access when opening this screen, but never require GPS
  // permission to select a point manually on the map.
  useEffect(() => {
    mounted.current = true;
    const requestOnEntry = async () => {
      try {
        const permission = await Location.getForegroundPermissionsAsync();
        if (!permission.granted && permission.canAskAgain) {
          await Location.requestForegroundPermissionsAsync();
        }
      } catch {
        // Manual map selection must keep working even without device-location support.
      }
    };
    void requestOnEntry();
    return () => {
      mounted.current = false;
    };
  }, []);

  const locateDeviceNow = async () => {
    if (locating || saving) return;
    setLocating(true);
    setError('');
    try {
      const gps = await getDevelopmentDeviceLocation();
      if (!mounted.current) return;
      if (!gps.ok) {
        setError(gps.message);
        return;
      }
      setCoordinate(gps.coordinate);
      setSelection({ source: 'gps' });
      setRecenterToken((token) => token + 1);
    } finally {
      if (mounted.current) setLocating(false);
    }
  };

  const changeMapPoint = (next: Coordinate) => {
    if (!validCoordinate(next)) return;
    setCoordinate(next);
    setSelection({ source: 'map' });
    setError('');
  };

  const save = async () => {
    if (!selection || saving) return;
    setSaving(true);
    setError('');
    let label = selection.label;

    if (!label) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 6500);
      try {
        label = await reverseGeocodeArabic(coordinate, controller.signal);
      } catch {
        // A real selected coordinate is still valid if reverse geocoding is offline.
        label =
          'موقع محدد · ' + coordinate.latitude.toFixed(4) + ', ' + coordinate.longitude.toFixed(4);
      } finally {
        clearTimeout(timeout);
      }
    }
    if (!mounted.current) return;
    setLocation({ coordinate, label, selectionVersion: 2 });
    router.back();
  };

  return (
    <SafeAreaView className="flex-1 bg-surface-canvas" style={{ flex: 1 }}>
      <View className="mx-auto w-full max-w-[430px] flex-1 px-5 pb-6 pt-3">
        <View
          className="min-h-14 flex-row items-center justify-between"
          style={{ direction: 'rtl' }}
        >
          <AuthBackButton label="رجوع إلى إكمال الملف" onPress={() => router.back()} />
          <Typography.Heading
            type="h3"
            className="font-ui-bold text-text-primary"
            style={{ textAlign: 'right', writingDirection: 'rtl', lineHeight: 35, paddingTop: 4 }}
          >
            حدّد منطقتك
          </Typography.Heading>
          <View className="w-11" />
        </View>

        <Typography.Paragraph
          className="mt-2 mb-4 font-ui-regular text-text-secondary"
          style={{ textAlign: 'right', writingDirection: 'rtl', lineHeight: 27 }}
        >
          حرّك الخريطة لتحديد النقطة تحت المؤشّر، أو استخدم موقعك الحالي.
        </Typography.Paragraph>

        <View
          className="min-h-[300px] flex-1 overflow-hidden rounded-form-field border border-border-default bg-surface-subtle"
          style={{ flex: 1 }}
        >
          <ProfileLocationMap
            coordinate={coordinate}
            onChange={changeMapPoint}
            onInteractiveChange={setMapReady}
            recenterToken={recenterToken}
          />
          <View pointerEvents="none" className="absolute left-3 right-3 top-3 items-center">
            <View className="rounded-full bg-surface-default px-4 py-2">
              <Typography.Paragraph
                type="body-sm"
                className="font-ui-medium text-text-primary"
                style={{ textAlign: 'center', writingDirection: 'rtl' }}
              >
                {mapReady ? 'حرّك الخريطة أو اضغط لتحديد الموقع' : 'جاري تهيئة الخريطة…'}
              </Typography.Paragraph>
            </View>
          </View>
        </View>

        <View className="mt-4 gap-3">
          <Button
            variant="outline"
            size="lg"
            className="min-h-[52px] rounded-form-field"
            isDisabled={locating || saving}
            onPress={() => void locateDeviceNow()}
          >
            <View className="flex-row items-center gap-2" style={{ direction: 'rtl' }}>
              <OutlineIcon name="map-pin" size={21} color={colors.action.primary} />
              <Typography.Paragraph className="font-ui-semibold text-text-primary">
                {locating ? 'جاري تحديد الموقع…' : 'استخدام موقعي الحالي'}
              </Typography.Paragraph>
            </View>
          </Button>

          <View className="min-h-12 rounded-form-field bg-action-subtle px-4 py-3">
            <Typography.Paragraph
              type="body-sm"
              className="font-ui-medium text-text-primary"
              style={{ textAlign: 'right', writingDirection: 'rtl', lineHeight: 23 }}
            >
              {selection?.label ??
                (selection
                  ? 'تم تحديد الموقع، اضغط اعتماد الموقع للحفظ.'
                  : 'حدّد نقطة على الخريطة أو استخدم موقعك الحالي للمتابعة.')}
            </Typography.Paragraph>
          </View>

          {error ? (
            <Typography.Paragraph
              className="font-ui-medium text-tone-danger-text"
              style={{ textAlign: 'right', writingDirection: 'rtl', lineHeight: 26 }}
            >
              {error}
            </Typography.Paragraph>
          ) : null}

          <Button
            variant="primary"
            size="lg"
            className="min-h-[54px] rounded-form-field bg-action-primary"
            isDisabled={!selection || saving}
            onPress={() => void save()}
          >
            <Button.Label className="font-ui-semibold text-text-on-action">
              {saving ? 'جاري حفظ الموقع…' : 'اعتماد الموقع'}
            </Button.Label>
          </Button>
        </View>
      </View>
    </SafeAreaView>
  );
}
