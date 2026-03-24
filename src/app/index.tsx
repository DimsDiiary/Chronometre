import { useState, useEffect, useRef } from "react";
import { Text, View, TouchableOpacity, ScrollView } from "react-native";
import { StatusBar } from "expo-status-bar";

const formatTime = (ms: number) => {
  const minutes = Math.floor(ms / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);
  const centiseconds = Math.floor((ms % 1000) / 10);
  return {
    minutes: String(minutes).padStart(2, "0"),
    seconds: String(seconds).padStart(2, "0"),
    centiseconds: String(centiseconds).padStart(2, "0"),
  };
};

export default function App() {
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [laps, setLaps] = useState<number[]>([]);
  const startRef = useRef<number>(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (running) {
      startRef.current = Date.now() - elapsed;
      intervalRef.current = setInterval(() => {
        setElapsed(Date.now() - startRef.current);
      }, 30);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [running]);

  const handleStartStop = () => setRunning((r) => !r);

  const handleLapReset = () => {
    if (running) {
      setLaps((prev) => [elapsed, ...prev]);
    } else {
      setElapsed(0);
      setLaps([]);
    }
  };

  const { minutes, seconds, centiseconds } = formatTime(elapsed);
  const bestLap = laps.length > 1 ? Math.min(...laps) : null;
  const worstLap = laps.length > 1 ? Math.max(...laps) : null;

  return (
    <View className="flex-1 bg-black items-center pt-16 px-5">
      <StatusBar style="light" />

      {/* Header */}
      <Text className="text-gray-500 text-xs tracking-widest uppercase mb-10">
        Chronomètre
      </Text>

      {/* Timer display */}
      <View className="items-center mb-4">
        <View className="flex-row items-end">
          <Text
            className={`text-8xl font-thin tracking-tighter leading-none ${
              running ? "text-white" : "text-gray-600"
            }`}
          >
            {minutes}:{seconds}
          </Text>
          <Text
            className={`text-4xl font-thin pb-2 ${
              running ? "text-gray-400" : "text-gray-700"
            }`}
          >
            .{centiseconds}
          </Text>
        </View>

        {/* Lap delta pill */}
        {laps.length > 0 ? (
          <View className="mt-3 bg-zinc-900 px-4 py-1 rounded-full border border-zinc-800">
            <Text className="text-gray-400 text-xs tracking-wide">
              Tour #{laps.length + 1}{"   "}
              {formatTime(elapsed - laps[0]).minutes}:
              {formatTime(elapsed - laps[0]).seconds}.
              {formatTime(elapsed - laps[0]).centiseconds}
            </Text>
          </View>
        ) : (
          <View className="h-8" />
        )}
      </View>

      {/* Stats cards */}
      {laps.length > 1 && (
        <View className="flex-row gap-3 mt-4 mb-2">
          <View className="bg-green-950 border border-green-900 rounded-2xl px-6 py-2 items-center">
            <Text className="text-green-500 text-xs tracking-widest uppercase mb-0.5">
              Meilleur
            </Text>
            <Text className="text-green-400 text-base font-light">
              {bestLap
                ? `${formatTime(bestLap).minutes}:${formatTime(bestLap).seconds}.${formatTime(bestLap).centiseconds}`
                : "--"}
            </Text>
          </View>
          <View className="bg-red-950 border border-red-900 rounded-2xl px-6 py-2 items-center">
            <Text className="text-red-500 text-xs tracking-widest uppercase mb-0.5">
              Pire
            </Text>
            <Text className="text-red-400 text-base font-light">
              {worstLap
                ? `${formatTime(worstLap).minutes}:${formatTime(worstLap).seconds}.${formatTime(worstLap).centiseconds}`
                : "--"}
            </Text>
          </View>
        </View>
      )}

      {/* Buttons */}
      <View className="flex-row gap-10 mt-10 mb-8 items-center">
        {/* Lap / Reset */}
        <TouchableOpacity
          className={`w-20 h-20 rounded-full bg-zinc-900 border border-zinc-800 items-center justify-center ${
            !(running || elapsed > 0) ? "opacity-30" : ""
          }`}
          onPress={handleLapReset}
          activeOpacity={0.7}
        >
          <Text className="text-white text-base font-medium">
            {running ? "Tour" : elapsed > 0 ? "Réinit." : "Tour"}
          </Text>
        </TouchableOpacity>

        {/* Start / Stop */}
        <TouchableOpacity
          className={`w-20 h-20 rounded-full border-2 items-center justify-center ${
            running
              ? "bg-red-950 border-red-500"
              : "bg-green-950 border-green-500"
          }`}
          onPress={handleStartStop}
          activeOpacity={0.7}
        >
          <Text
            className={`text-base font-semibold ${
              running ? "text-red-400" : "text-green-400"
            }`}
          >
            {running ? "Stop" : "Start"}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Divider */}
      {laps.length > 0 && (
        <View className="w-full h-px bg-zinc-800 mb-1" />
      )}

      {/* Laps list */}
      <ScrollView className="w-full" showsVerticalScrollIndicator={false}>
        {laps.map((lapMs, i) => {
          const lapIndex = laps.length - i;
          const { minutes: lm, seconds: ls, centiseconds: lc } = formatTime(lapMs);
          const isBest = lapMs === bestLap;
          const isWorst = lapMs === worstLap;

          return (
            <View
              key={i}
              className="flex-row justify-between items-center py-3.5 border-b border-zinc-900"
            >
              {/* Left side */}
              <View className="flex-row items-center gap-2">
                {isBest && (
                  <View className="bg-green-950 rounded-full px-2 py-0.5">
                    <Text className="text-green-400 text-xs">↑</Text>
                  </View>
                )}
                {isWorst && (
                  <View className="bg-red-950 rounded-full px-2 py-0.5">
                    <Text className="text-red-400 text-xs">↓</Text>
                  </View>
                )}
                {!isBest && !isWorst && <View className="w-6" />}
                <Text
                  className={`text-base font-normal ${
                    isBest
                      ? "text-green-400"
                      : isWorst
                      ? "text-red-400"
                      : "text-white"
                  }`}
                >
                  Tour {lapIndex}
                </Text>
              </View>

              {/* Time */}
              <Text
                className={`text-base font-light tracking-tight ${
                  isBest
                    ? "text-green-400"
                    : isWorst
                    ? "text-red-400"
                    : "text-gray-300"
                }`}
              >
                {lm}:{ls}.{lc}
              </Text>
            </View>
          );
        })}
        <View className="h-10" />
      </ScrollView>
    </View>
  );
}