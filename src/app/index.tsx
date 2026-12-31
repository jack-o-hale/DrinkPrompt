import { Button, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AnimatedIcon } from '@/components/animated-icon';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useLocalSearchParams, useRouter } from 'expo-router';

export default function HomeScreen() {
    const { players } = useLocalSearchParams<{players: string}>();
    const playerCount = players ? players.split(',').length : 0;

    const router = useRouter();

    const navigateToPlayerManagement = () => {
        router.push({pathname: "/players", params: {players: players}});
    }

    const startGame = () => {
        router.push({pathname: "/game", params: {players: players}});
    }

    return (
        <ThemedView style={styles.container}>
            <SafeAreaView style={styles.safeArea}>

                <ThemedView style={{...styles.heroSection}}>
                    <AnimatedIcon />
                    <ThemedText type="title" style={styles.title}>
                        Welcome to&nbsp;Drink Prompt
                    </ThemedText>
                </ThemedView>

                <Button
                    title="Player Management"
                    onPress={navigateToPlayerManagement}
                />

                {playerCount < 2 ?
                <Button 
                    title="Start Game"
                    disabled
                />
                :
                <Button
                    title="Start Game"
                    onPress={startGame}
                />
                }
                
        
            </SafeAreaView>
        </ThemedView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        flexDirection: 'row',
    },
    safeArea: {
        flex: 1,
        paddingHorizontal: Spacing.four,
        alignItems: 'center',
        gap: Spacing.three,
        paddingBottom: BottomTabInset + Spacing.three,
        maxWidth: MaxContentWidth,
    },
    heroSection: {
        alignItems: 'center',
        justifyContent: 'center',
        flex: 1,
        paddingHorizontal: Spacing.four,
        gap: Spacing.four,
    },
    title: {
        textAlign: 'center',
    },
    code: {
        textTransform: 'uppercase',
    },
    stepContainer: {
        gap: Spacing.three,
        alignSelf: 'stretch',
        paddingHorizontal: Spacing.three,
        paddingVertical: Spacing.four,
        borderRadius: Spacing.four,
    },
});
