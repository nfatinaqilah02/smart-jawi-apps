import { Image } from 'expo-image';
import { forwardRef, useImperativeHandle, useRef, useState, type ComponentRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Svg, { Path } from 'react-native-svg';
import ViewShot from 'react-native-view-shot';

import type { WritingGuide, WritingTemplateSource } from '@/lib/api/types';

export interface DrawingCanvasHandle {
  capture: () => Promise<string | null>;
  clear: () => void;
  hasStrokes: () => boolean;
}

interface Point {
  x: number;
  y: number;
}

interface DrawingCanvasProps {
  templateSource?: WritingTemplateSource | null;
  writingGuide?: WritingGuide | null;
  onDrawingStart?: () => void;
  onDrawingEnd?: () => void;
}

const DEFAULT_INK_COLOR = '#111827';
const DEFAULT_STROKE_WIDTH = 16;
const MIN_POINT_DISTANCE = 2;

function distance(a: Point, b: Point): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function pointsToPath(points: Point[]): string {
  if (points.length === 0) {
    return '';
  }

  if (points.length === 1) {
    const point = points[0];
    return `M ${point.x} ${point.y} L ${point.x + 0.1} ${point.y + 0.1}`;
  }

  let path = `M ${points[0].x} ${points[0].y}`;
  for (let index = 1; index < points.length; index += 1) {
    const point = points[index];
    path += ` L ${point.x} ${point.y}`;
  }
  return path;
}

export const DrawingCanvas = forwardRef<DrawingCanvasHandle, DrawingCanvasProps>(
  function DrawingCanvas(
    { templateSource, writingGuide, onDrawingStart, onDrawingEnd },
    ref
  ) {
    const viewShotRef = useRef<ComponentRef<typeof ViewShot>>(null);
    const [finishedPaths, setFinishedPaths] = useState<string[]>([]);
    const [activePath, setActivePath] = useState('');
    const currentPoints = useRef<Point[]>([]);
    const strokeCountRef = useRef(0);

    const inkColor = writingGuide?.ink_color ?? DEFAULT_INK_COLOR;
    const strokeWidth = writingGuide?.ink_stroke_width ?? DEFAULT_STROKE_WIDTH;

    useImperativeHandle(ref, () => ({
      async capture() {
        return viewShotRef.current?.capture?.() ?? null;
      },
      clear() {
        currentPoints.current = [];
        strokeCountRef.current = 0;
        setActivePath('');
        setFinishedPaths([]);
      },
      hasStrokes() {
        return strokeCountRef.current > 0 || activePath.length > 0;
      },
    }));

    const panGesture = Gesture.Pan()
      .minDistance(0)
      .onBegin((event) => {
        onDrawingStart?.();
        const point = { x: event.x, y: event.y };
        currentPoints.current = [point];
        setActivePath(pointsToPath(currentPoints.current));
      })
      .onUpdate((event) => {
        const point = { x: event.x, y: event.y };
        const lastPoint = currentPoints.current[currentPoints.current.length - 1];

        if (lastPoint && distance(lastPoint, point) < MIN_POINT_DISTANCE) {
          return;
        }

        currentPoints.current.push(point);
        setActivePath(pointsToPath(currentPoints.current));
      })
      .onFinalize(() => {
        const finished = pointsToPath(currentPoints.current);
        if (finished) {
          strokeCountRef.current += 1;
          setFinishedPaths((prev) => [...prev, finished]);
        }
        currentPoints.current = [];
        setActivePath('');
        onDrawingEnd?.();
      })
      .runOnJS(true);

    return (
      <View style={styles.wrapper}>
        {templateSource ? (
          <Image
            source={{
              uri: templateSource.uri,
              headers: templateSource.headers,
            }}
            style={styles.guideLayer}
            contentFit="fill"
            transition={200}
          />
        ) : null}

        <ViewShot
          ref={viewShotRef}
          style={styles.drawingLayer}
          options={{ format: 'png', quality: 1, result: 'tmpfile' }}
        >
          <GestureDetector gesture={panGesture}>
            <View style={styles.strokeSurface}>
              <Svg style={StyleSheet.absoluteFill}>
                {finishedPaths.map((path, index) => (
                  <Path
                    key={`finished-${index}`}
                    d={path}
                    stroke={inkColor}
                    strokeWidth={strokeWidth}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                  />
                ))}
                {activePath ? (
                  <Path
                    d={activePath}
                    stroke={inkColor}
                    strokeWidth={strokeWidth}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                  />
                ) : null}
              </Svg>
            </View>
          </GestureDetector>
        </ViewShot>
      </View>
    );
  }
);

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#fff',
  },
  guideLayer: {
    ...StyleSheet.absoluteFillObject,
  },
  drawingLayer: {
    ...StyleSheet.absoluteFillObject,
  },
  strokeSurface: {
    flex: 1,
    backgroundColor: 'transparent',
  },
});
