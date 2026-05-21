import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import {
    limitToLast,
    onValue,
    orderByChild,
    query,
    ref,
    set,
} from 'firebase/database';
import React, { memo, useEffect, useRef, useState } from 'react';
import {
    Animated,
    Dimensions,
    Easing,
    Image,
    ImageBackground,
    PanResponder,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { auth, database } from '../services/connectionFirebase';

// ─── Constantes ─────────────────────────────────────────────────────────────

const { width, height } = Dimensions.get('window');

const ROCKET_SIZE         = 70;
const ROCKET_INITIAL_X    = width / 2 - ROCKET_SIZE / 2;
const ROCKET_INITIAL_Y    = height - 160;
const COLLISION_RADIUS    = 32;
const MAX_ASTEROIDS       = 15;
const BASE_SPAWN_INTERVAL = 500;
const MIN_SPAWN_INTERVAL  = 180;
const BASE_SPEED          = 3.2;

const rocketGif     = require('../../assets/images/rocket-animation.gif');
const backgroundImg = require('../../assets/images/background.jpg');
const ufoImg        = require('../../assets/images/ufo.png');
const sateliteImg   = require('../../assets/images/satelite.png');

const asteroidImages = [
    require('../../assets/images/asteroid1.png'),
    require('../../assets/images/asteroid2.png'),
    require('../../assets/images/asteroid3.png'),
];

// ─── Tipos ───────────────────────────────────────────────────────────────────

type ObstacleType = 'asteroid' | 'ufo' | 'satelite';

interface Obstacle {
    id: string;
    type: ObstacleType;
    x: number;
    y: number;
    img: any;
    size: number;
    // Asteroid
    rotDuration?: number;
    // UFO — velocidade nas duas direções (rebate nas bordas)
    vx?: number;
    vy?: number;
    // Satélite — ângulo e curvatura
    angle?: number;
    angleDelta?: number;
    speed?: number;
}

interface PodiumEntry {
    nome: string;
    score: number;
    foto: string;
    uid: string;
}

// ─── Componente de Asteroide ─────────────────────────────────────────────────

const AsteroidItem = memo(({ item }: { item: Obstacle }) => {
    const rotation = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.loop(
            Animated.timing(rotation, {
                toValue: 1,
                duration: item.rotDuration ?? 4000,
                easing: Easing.linear,
                useNativeDriver: true,
            })
        ).start();
    }, []);

    const spin = rotation.interpolate({
        inputRange:  [0, 1],
        outputRange: ['0deg', '360deg'],
    });

    return (
        <Animated.Image
            source={item.img}
            style={[
                styles.obstacle,
                {
                    left:      item.x,
                    top:       item.y,
                    width:     item.size,
                    height:    item.size,
                    transform: [{ rotate: spin }],
                },
            ]}
        />
    );
});

// ─── Componente de UFO (sem rotação, flutua) ─────────────────────────────────

const UfoItem = memo(({ item }: { item: Obstacle }) => {
    const float = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.loop(
            Animated.sequence([
                Animated.timing(float, { toValue: 6,  duration: 600, useNativeDriver: true, easing: Easing.inOut(Easing.sin) }),
                Animated.timing(float, { toValue: -6, duration: 600, useNativeDriver: true, easing: Easing.inOut(Easing.sin) }),
            ])
        ).start();
    }, []);

    return (
        <Animated.Image
            source={item.img}
            style={[
                styles.obstacle,
                {
                    left:      item.x,
                    top:       item.y,
                    width:     item.size,
                    height:    item.size,
                    transform: [{ translateY: float }],
                },
            ]}
        />
    );
});

// ─── Componente de Satélite ───────────────────────────────────────────────────

const SateliteItem = memo(({ item }: { item: Obstacle }) => (
    <Image
        source={item.img}
        style={[
            styles.obstacle,
            {
                left:   item.x,
                top:    item.y,
                width:  item.size,
                height: item.size,
            },
        ]}
    />
));

// ─── Tela Principal ──────────────────────────────────────────────────────────

export default function GameScreen() {
    const navigation = useNavigation();
    const user       = auth.currentUser;

    const [gameActive,    setGameActive]    = useState(false);
    const [gameOverState, setGameOverState] = useState(false);
    const [score,         setScore]         = useState(0);
    const [highScore,     setHighScore]     = useState(0);
    const [obstacles,     setObstacles]     = useState<Obstacle[]>([]);
    const [firstRun,      setFirstRun]      = useState(true);
    const [podium,        setPodium]        = useState<PodiumEntry[]>([]);

    const pan           = useRef(new Animated.ValueXY({ x: ROCKET_INITIAL_X, y: ROCKET_INITIAL_Y })).current;
    const rocketPos     = useRef({ x: ROCKET_INITIAL_X, y: ROCKET_INITIAL_Y });
    const scoreRef      = useRef(0);
    const gameActiveRef = useRef(false);

    useEffect(() => {
        const id = pan.addListener((value) => { rocketPos.current = value; });
        return () => pan.removeListener(id);
    }, []);

    useEffect(() => {
        gameActiveRef.current = gameActive;
    }, [gameActive]);

    useEffect(() => {
        if (user) {
            onValue(ref(database, `leaderboard/${user.uid}`), (snapshot) => {
                if (snapshot.exists()) setHighScore(snapshot.val().score);
            });
        }

        const leaderboardRef = query(
            ref(database, 'leaderboard'),
            orderByChild('score'),
            limitToLast(3)
        );

        onValue(leaderboardRef, (snapshot) => {
            const data = snapshot.val();
            if (data) {
                const list = Object.keys(data)
                    .map((key) => data[key])
                    .sort((a: PodiumEntry, b: PodiumEntry) => b.score - a.score);
                setPodium(list);
            }
        });
    }, [user]);

    // ── PanResponder ─────────────────────────────────────────────────────────

    const panResponder = useRef(
        PanResponder.create({
            onStartShouldSetPanResponder:        () => gameActiveRef.current,
            onMoveShouldSetPanResponder:         () => gameActiveRef.current,
            onStartShouldSetPanResponderCapture: () => gameActiveRef.current,
            onMoveShouldSetPanResponderCapture:  () => gameActiveRef.current,
            onPanResponderGrant: () => {
                pan.setOffset({ x: rocketPos.current.x, y: rocketPos.current.y });
                pan.setValue({ x: 0, y: 0 });
            },
            onPanResponderMove: (_e, gesture) => {
                let nextX = gesture.dx + (pan.x as any)._offset;
                let nextY = gesture.dy + (pan.y as any)._offset;
                nextX = Math.max(0,  Math.min(nextX, width - ROCKET_SIZE));
                nextY = Math.max(50, Math.min(nextY, height - 80));
                pan.x.setValue(nextX - (pan.x as any)._offset);
                pan.y.setValue(nextY - (pan.y as any)._offset);
            },
            onPanResponderRelease: () => {
                pan.flattenOffset();
            },
        })
    ).current;

    // ── Spawners ──────────────────────────────────────────────────────────────

    const spawnAsteroid = (): Obstacle => ({
        id:          Math.random().toString(),
        type:        'asteroid',
        x:           Math.random() * (width - 50),
        y:           -60,
        img:         asteroidImages[Math.floor(Math.random() * 3)],
        size:        35 + Math.random() * 30,
        rotDuration: 3000 + Math.random() * 5000,
    });

    const spawnUfo = (): Obstacle => {
        // Começa numa lateral aleatória
        const fromLeft = Math.random() > 0.5;
        const speed    = 3 + Math.random() * 2;
        return {
            id:   Math.random().toString(),
            type: 'ufo',
            x:    fromLeft ? -60 : width + 10,
            y:    80 + Math.random() * (height * 0.5),
            img:  ufoImg,
            size: 55,
            vx:   fromLeft ? speed : -speed,   // horizontal
            vy:   (Math.random() > 0.5 ? 1 : -1) * (1.5 + Math.random() * 1.5), // diagonal leve
        };
    };

    const spawnSatelite = (): Obstacle => ({
        id:         Math.random().toString(),
        type:       'satelite',
        x:          Math.random() * (width - 50),
        y:          -60,
        img:        sateliteImg,
        size:       45,
        angle:      0,
        // angleDelta define a "curvatura" — positivo curva para direita, negativo para esquerda
        angleDelta: (Math.random() > 0.5 ? 1 : -1) * (0.025 + Math.random() * 0.03),
        speed:      2.5 + Math.random() * 1.5,
    });

    // ── Game loop ────────────────────────────────────────────────────────────

    useEffect(() => {
        let frame: number;
        let lastSpawn    = 0;
        let lastUfo      = 0;
        let lastSatelite = 0;

        const loop = (time: number) => {
            if (!gameActiveRef.current) return;

            const spawnInterval = Math.max(
                MIN_SPAWN_INTERVAL,
                BASE_SPAWN_INTERVAL - scoreRef.current * 1.5
            );

            // Spawn asteroide
            if (time - lastSpawn > spawnInterval) {
                setObstacles((prev) => [...prev.slice(-MAX_ASTEROIDS), spawnAsteroid()]);
                lastSpawn = time;
                scoreRef.current += 1;
                setScore(scoreRef.current);
            }

            // Spawn UFO a cada ~6s
            if (time - lastUfo > 6000) {
                setObstacles((prev) => [...prev, spawnUfo()]);
                lastUfo = time;
            }

            // Spawn Satélite a cada ~8s
            if (time - lastSatelite > 8000) {
                setObstacles((prev) => [...prev, spawnSatelite()]);
                lastSatelite = time;
            }

            // Atualiza posições e detecta colisões
            setObstacles((prev) =>
                prev
                    .map((obs) => {
                        let { x, y, vx, vy, angle, angleDelta, speed } = obs;

                        if (obs.type === 'asteroid') {
                            const s = BASE_SPEED + scoreRef.current / 35;
                            y = y + s;
                        }

                        else if (obs.type === 'ufo') {
                            // Move em diagonal
                            x = x + (vx ?? 0);
                            y = y + (vy ?? 0);

                            // Rebate nas bordas horizontais
                            if (x <= 0) {
                                x  = 0;
                                vx = Math.abs(vx ?? 3);
                            } else if (x >= width - obs.size) {
                                x  = width - obs.size;
                                vx = -Math.abs(vx ?? 3);
                            }

                            // Rebate nas bordas verticais (apenas na metade superior)
                            if (y <= 50) {
                                y  = 50;
                                vy = Math.abs(vy ?? 1.5);
                            } else if (y >= height * 0.65) {
                                y  = height * 0.65;
                                vy = -Math.abs(vy ?? 1.5);
                            }
                        }

                        else if (obs.type === 'satelite') {
                            // Movimento em curva: ângulo muda a cada frame
                            const newAngle = (angle ?? 0) + (angleDelta ?? 0.03);
                            x = x + Math.sin(newAngle) * 3.5; // curva horizontal
                            y = y + (speed ?? 3);              // desce sempre
                            angle = newAngle;

                            // Mantém dentro da tela horizontalmente
                            if (x < -obs.size) x = width;
                            if (x > width)     x = -obs.size;
                        }

                        // Colisão
                        const dx = Math.abs(x - rocketPos.current.x);
                        const dy = Math.abs(y - rocketPos.current.y);
                        if (dx < COLLISION_RADIUS && dy < COLLISION_RADIUS) {
                            setGameActive(false);
                            setGameOverState(true);
                            saveFinalScore(scoreRef.current);
                        }

                        return { ...obs, x, y, vx, vy, angle };
                    })
                    .filter((obs) => obs.y < height + 80)
            );

            frame = requestAnimationFrame(loop);
        };

        if (gameActive) frame = requestAnimationFrame(loop);
        return () => cancelAnimationFrame(frame);
    }, [gameActive]);

    // ── Salva pontuação ──────────────────────────────────────────────────────

    const saveFinalScore = async (val: number) => {
        if (!user || val <= highScore) return;

        onValue(
            ref(database, `users/${user.uid}`),
            (snapshot) => {
                const userData = snapshot.val();
                const userPhoto =
                    userData?.fotoUrl ??
                    `https://ui-avatars.com/api/?name=${userData?.nome ?? 'P'}&background=random`;

                set(ref(database, `leaderboard/${user.uid}`), {
                    nome:  userData?.nome ?? user.email?.split('@')[0],
                    score: val,
                    foto:  userPhoto,
                    uid:   user.uid,
                });

                setHighScore(val);
            },
            { onlyOnce: true }
        );
    };

    // ── Inicia partida ───────────────────────────────────────────────────────

    const startGame = () => {
        scoreRef.current = 0;
        setScore(0);
        setObstacles([]);
        setGameOverState(false);
        setFirstRun(false);
        pan.setValue({ x: ROCKET_INITIAL_X, y: ROCKET_INITIAL_Y });
        setGameActive(true);
    };

    // ── Render de cada obstáculo ─────────────────────────────────────────────

    const renderObstacle = (obs: Obstacle) => {
        switch (obs.type) {
            case 'ufo':      return <UfoItem      key={obs.id} item={obs} />;
            case 'satelite': return <SateliteItem key={obs.id} item={obs} />;
            default:         return <AsteroidItem key={obs.id} item={obs} />;
        }
    };

    // ── Render ───────────────────────────────────────────────────────────────

    return (
        <SafeAreaView style={styles.container}>
            <ImageBackground source={backgroundImg} style={styles.background} resizeMode="cover">

                <View style={styles.darkOverlay} />

                <View style={styles.hud}>
                    <Text style={styles.scoreText}>{score}m</Text>
                    <Text style={styles.highScoreText}>Recorde: {highScore}m</Text>
                </View>

                {!gameActive && (
                    <TouchableOpacity style={styles.back} onPress={() => navigation.goBack()}>
                        <Ionicons name="close-circle" size={40} color="#FFF" />
                    </TouchableOpacity>
                )}

                {obstacles.map(renderObstacle)}

                <Animated.View
                    {...panResponder.panHandlers}
                    style={[pan.getLayout(), styles.rocketContainer]}
                >
                    <Image source={rocketGif} style={styles.rocket} />
                </Animated.View>

                {!gameActive && (
                    <View
                        style={styles.overlayMenu}
                        onStartShouldSetResponder={() => true}
                        onMoveShouldSetResponder={() => true}
                    >
                        <ScrollView
                            contentContainerStyle={styles.scrollContent}
                            showsVerticalScrollIndicator={false}
                            scrollEnabled={!gameActive}
                        >
                            <Image source={rocketGif} style={styles.gifHeader} />

                            <Text style={styles.title}>
                                {gameOverState ? 'MISSÃO ABORTADA' : 'ROCKET SPACE'}
                            </Text>

                            {gameOverState && (
                                <View style={styles.scoreResult}>
                                    <Text style={styles.resultLabel}>Sua Distância</Text>
                                    <Text style={styles.resultValue}>{score}m</Text>
                                </View>
                            )}

                            <View style={styles.leaderboardContainer}>
                                <Text style={styles.leaderTitle}>🏆 TOP 3 PILOTOS</Text>
                                {podium.map((item, index) => (
                                    <View key={index} style={styles.podiumItem}>
                                        <Text style={styles.rankText}>{index + 1}º</Text>
                                        <Image source={{ uri: item.foto }} style={styles.podiumAvatar} />
                                        <View style={styles.podiumInfo}>
                                            <Text style={styles.podiumName} numberOfLines={1}>
                                                {item.nome}
                                            </Text>
                                            <Text style={styles.podiumScore}>{item.score}m</Text>
                                        </View>
                                    </View>
                                ))}
                            </View>

                            <View style={styles.btnRow}>
                                <TouchableOpacity style={styles.btn} onPress={startGame}>
                                    <Text style={styles.btnText}>
                                        {firstRun ? 'INICIAR' : 'TENTAR NOVAMENTE'}
                                    </Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={[styles.btn, styles.btnSecondary]}
                                    onPress={() => navigation.goBack()}
                                >
                                    <Text style={styles.btnText}>SAIR</Text>
                                </TouchableOpacity>
                            </View>
                        </ScrollView>
                    </View>
                )}

            </ImageBackground>
        </SafeAreaView>
    );
}

// ─── Estilos ─────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000',
    },
    background: {
        width,
        height,
    },
    darkOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0, 0, 0, 0.75)',
    },
    hud: {
        position:        'absolute',
        top:             60,
        left:            20,
        zIndex:          10,
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        padding:         10,
        borderRadius:    10,
    },
    scoreText: {
        color:      '#FFF',
        fontSize:   32,
        fontWeight: '900',
    },
    highScoreText: {
        color:      '#FF9500',
        fontSize:   14,
        fontWeight: 'bold',
    },
    back: {
        position: 'absolute',
        top:      60,
        right:    20,
        zIndex:   30,
    },
    rocketContainer: {
        position: 'absolute',
        width:    ROCKET_SIZE,
        height:   ROCKET_SIZE,
        zIndex:   5,
    },
    rocket: {
        width:      ROCKET_SIZE,
        height:     ROCKET_SIZE,
        resizeMode: 'contain',
    },
    obstacle: {
        position:   'absolute',
        resizeMode: 'contain',
        zIndex:     3,
    },
    overlayMenu: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0, 0, 0, 0.9)',
        zIndex:          25,
    },
    scrollContent: {
        alignItems:      'center',
        paddingVertical: 80,
        width,
    },
    gifHeader: {
        width:        100,
        height:       100,
        marginBottom: 10,
    },
    title: {
        color:      '#FFF',
        fontSize:   28,
        fontWeight: '900',
        textAlign:  'center',
    },
    scoreResult: {
        alignItems:    'center',
        marginVertical: 20,
    },
    resultLabel: {
        color:    '#94A3B8',
        fontSize: 14,
    },
    resultValue: {
        color:      '#FF9500',
        fontSize:   40,
        fontWeight: 'bold',
    },
    leaderboardContainer: {
        width:           '85%',
        backgroundColor: 'rgba(30, 41, 59, 0.5)',
        borderRadius:    20,
        padding:         20,
        marginVertical:  20,
        borderWidth:     1,
        borderColor:     '#334155',
    },
    leaderTitle: {
        color:        '#FF9500',
        fontSize:     16,
        fontWeight:   'bold',
        textAlign:    'center',
        marginBottom: 15,
    },
    podiumItem: {
        flexDirection:   'row',
        alignItems:      'center',
        marginBottom:    12,
        backgroundColor: 'rgba(15, 23, 42, 0.8)',
        padding:         10,
        borderRadius:    12,
    },
    rankText: {
        color:      '#FF9500',
        fontSize:   18,
        fontWeight: '900',
        width:      35,
    },
    podiumAvatar: {
        width:        44,
        height:       44,
        borderRadius: 22,
        borderWidth:  2,
        borderColor:  '#FF9500',
    },
    podiumInfo: {
        marginLeft: 12,
        flex:       1,
    },
    podiumName: {
        color:      '#FFF',
        fontSize:   15,
        fontWeight: 'bold',
    },
    podiumScore: {
        color:    '#94A3B8',
        fontSize: 12,
    },
    btnRow: {
        flexDirection: 'row',
        marginTop:     20,
    },
    btn: {
        backgroundColor:   '#FF9500',
        paddingHorizontal: 25,
        paddingVertical:   18,
        borderRadius:      15,
    },
    btnSecondary: {
        backgroundColor: 'rgba(51, 65, 85, 0.8)',
        marginLeft:      10,
    },
    btnText: {
        color:      '#FFF',
        fontWeight: 'bold',
        fontSize:   15,
    },
});
