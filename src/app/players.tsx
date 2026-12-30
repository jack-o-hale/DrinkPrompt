import { Button, FlatList, StyleSheet, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';


export default function PlayersScreen() {
    const router = useRouter();

    const { players } = useLocalSearchParams<{players: string}>();
    console.log("players from request: " + players);
    console.log("type check: " + typeof(players));

    const [newPlayer, setNewPlayer] = useState('');
    const [updatedPlayers, setUpdatedPlayers] = useState(players ? players.split(',') : []);
    console.log("players tracked by this page: " + updatedPlayers);
    console.log("type check: " + typeof(updatedPlayers));

    const submitNewName = () => {
        setUpdatedPlayers([...updatedPlayers, newPlayer]);
        setNewPlayer('');
    }

    const resetPlayers = () => {
        setUpdatedPlayers([]);
    }

    const returnToMainMenu = () => {
        router.push({pathname: "/", params: {players: updatedPlayers}});
    }

    const listData = updatedPlayers.map((p, i) => { return {id: i, title: p}; });

    return (
        <ThemedView style={styles.container}>
            <SafeAreaView style={styles.safeArea}>
                <ThemedView>
          
                    <ThemedText type="title" style={styles.title}>
                        Current Players: {updatedPlayers.length}
                    </ThemedText>

                    <ThemedView style={styles.listContainer}>
                        <FlatList
                            data={listData}
                            renderItem={({item}) => <ThemedText style={styles.item}>{item.title}</ThemedText>}
                        />
                    </ThemedView>

                    <TextInput
                        inputMode="text"
                        submitBehavior="blurAndSubmit"
                        autoFocus={true}
                        onSubmitEditing={submitNewName}
                        //clearButtonMode="always"
                        enterKeyHint="next"
                        value={newPlayer}
                        onChangeText={setNewPlayer}
                        style={styles.input}
                        placeholder='enter player name'
                    />

                    <ThemedView style={styles.buttonContainer}>
                        <Button
                            title="Add Player"
                            onPress={submitNewName}
                        />
                    </ThemedView>

                    <ThemedView style={styles.buttonContainer}>
                        <Button
                            title="Reset List"
                            onPress={resetPlayers}
                        />
                    </ThemedView>

                    <ThemedView style={styles.buttonContainer}>
                        <Button
                            title="Back to Main Menu"
                            onPress={returnToMainMenu}
                            style={styles.buttonContainer}
                        />
                    </ThemedView>

                </ThemedView>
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
    item: {
        backgroundColor: '#f0f0f0',
        padding: 20,
        marginVertical: 8,
        marginHorizontal: 16,
    },
    input: {
        borderColor: '#f0f0f0',
        borderWidth: 2,
        borderStyle: 'solid',
        margin: 20,
    },
    title: {
        textAlign: 'center',
    },
    listContainer: {
        margin: 20,
        borderColor: '#f0f0f0',
        borderStyle: 'solid',
        borderWidth: 5,
        minHeight: 100,
    },
    buttonContainer: {
        margin: 10,
    },
});