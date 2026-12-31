import { Button, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';

import ColorLensIcon from '@mui/icons-material/ColorLens';
import HelpIcon from '@mui/icons-material/Help';

import { persistentPrompts, reboundPrompts, singletonPrompts } from '../constants/prompts.json';

const BACKGROUND_COLORS_DEFAULT = ['#d4f5a3', '#a3f5b0', '#a3f5ed', '#a3bff5', '#c4a3f5', '#f5a3e8', '#f5a3ab', '#f5d9a3'];
const BACKGROUND_COLORS_RAINBOW = ['#d4f5a3', '#acf3a5', '#f3eca5', '#a6f2c5', '#f2c5a6', '#a8f0ea', '#f0a8ae', '#a9d3ef']  // classic rainbow
const BACKGROUND_COLORS_FUTURE = ['#ebadd2', '#eaaeb4', '#e4aeea', '#e9c6af', '#c6afe9', '#e8e3b0', '#b0b6e8', '#d1e7b1']  // 'futurism'
const BACKGROUND_COLORS_DEADLY =  ['[#cae5b3', '#b4e4b6', '#e2e4b4', '#b5e3ce', '#e3ceb5', '#b5e1e3', '#e3b6b5', '#b6cae2']  // 'deadly'
const BACKGROUND_COLORS_TRANS =  ['#baacec', '#daadeb', '#adbeeb', '#eaaedd', '#aeddea', '#e9afbf', '#afe9d9', '#e8bcb0']  // 'trans lives matter'

/*

where do persistent prompts endings go when the random length puts them beyond the end of the queue
- if they no longer are in the queue, they that would explain why we run out of prompts filling in from the singletons
  + fallback 1: add default filler prompt
  - fallback 2: put ending prompt at end and push every thing down - complex
  + fallback 3: determine distance first, then look for a random spot with another open spot that distance away

fallback 1 stops the error, but we need to figure out why the queue is needing more prompts than we have
*/

/* TODO: generate name and drinknumber, then pass those along to build function so we can call it for each part of the prompt, then we can split persist and rebound prompts into separate json fields rather than a string with a split symbol */

const STARTING_PROMPT = "Welcome to Drink Prompt! Press the \"Next Prompt\" button to start.";

const MAX_DRINKS = 6;
const MIN_PERSIST = 7;
const MAX_PERSIST = 17;

function randomInt(min: number, max: number) {
    return Math.floor(Math.random() * (max - min) ) + min;
}

function pickNextFurthestAvailableSpot(l: string[], s: number) {
    let g = s;
    while (l[++g]) 
        if (g > l.length)
            g = 1;
    return g;
}

function pickRandomAvailableSpot(l: string[]) {
    var guess = randomInt(1, l.length) - 1;
    return pickNextFurthestAvailableSpot(l, guess);
}

/*async function getPromptListFromFile(filename: string) {
    const promptList = [];
    const file = await fetch(filename);
    const textContent = await file.text();
    for (const promptText in textContent.split("/n")) {
        promptList.push(promptText);
    }
    return promptList;
}*/

type promptObject = {
    prompt: string,
    hint?: string,
}

export default function PlayersScreen() {
    const router = useRouter();

    const { players } = useLocalSearchParams<{players: string}>();
    const playersList = players ? players.split(',') : [];

    const [ promptQueue, setPromptQueue ] = useState([STARTING_PROMPT]);
    const [ hintQueue, setHintQueue ] = useState(['']);
    const [ currentPrompt, setCurrentPrompt ] = useState(0);
    const [ randomBackgroundColors, setRandomBackgroundColors ] = useState(BACKGROUND_COLORS_DEFAULT);

    const [ readyToPlay, setReadyToPlay ] = useState(false);
    const [ hintVisible, setHintVisible ] = useState(false);

    const [ selectedColorSet, setSelectedColorSet ] = useState(0);

    function buildPrompt(prompt: string): string {
        var builtPrompt = prompt || '';
        if (builtPrompt.includes('%s')) {
            const randomPlayerIndex = randomInt(0, playersList.length - 1);
            const randomPlayerName = playersList[randomPlayerIndex];
            builtPrompt = builtPrompt.replaceAll('%s',randomPlayerName);
        }
        if (builtPrompt.includes('%d')) {
            const randomDrinkCount = randomInt(1, MAX_DRINKS);
            builtPrompt = builtPrompt.replaceAll('%d', randomDrinkCount.toString());
        }
        return builtPrompt;
    }

    async function createPromptQueue() {
        //const reboundPrompts = await getPromptListFromFile('./assets/text/reboundprompts.txt');
        //const persistentPrompts = await getPromptListFromFile('./assets/text/persistentprompts.txt');
        //const singletonPrompts = await getPromptListFromFile('./assets/text/prompts.txt');
        const queueLength = (reboundPrompts.length * 2) + (persistentPrompts.length * 2) + singletonPrompts.length;
        
        const newPromptQueue = Array(queueLength).fill('');
        
        const newHintQueue = Array(queueLength).fill('');
        
        newPromptQueue[0] = STARTING_PROMPT;

        for (const reboundPrompt of reboundPrompts) {
            var startingIndex = pickRandomAvailableSpot(newPromptQueue);
            while (newPromptQueue[startingIndex + 1])
                startingIndex = pickNextFurthestAvailableSpot(newPromptQueue, startingIndex);

            const [builtStartingPrompt, builtEndingPrompt] = buildPrompt(reboundPrompt.prompt).split('@');

            newPromptQueue[startingIndex] = builtStartingPrompt;
            newPromptQueue[startingIndex + 1] = builtEndingPrompt;
        }

        for (const persistentPrompt of persistentPrompts) {
            const randomLifetime = randomInt(MIN_PERSIST, MAX_PERSIST);
            var startingIndex = pickRandomAvailableSpot(newPromptQueue);
            while(newPromptQueue[startingIndex + randomLifetime])
                startingIndex = pickRandomAvailableSpot(newPromptQueue);
            const endingIndex = startingIndex + randomLifetime;
            
            const [builtStartingPrompt, builtEndingPrompt] = buildPrompt(persistentPrompt.prompt).split('@');

            newPromptQueue[startingIndex] = builtStartingPrompt;
            newPromptQueue[endingIndex] = builtEndingPrompt;

            if(persistentPrompt.hint)
                hintQueue[startingIndex] = persistentPrompt.hint;
        }

        var promptsUsed = 0;
        
        const randomizedPrompts = [...singletonPrompts].sort((a, b) => { return Math.random() - 0.5; });
        
        for (var i = 1; i < newPromptQueue.length; i++) {
            if (newPromptQueue[i])
                continue;
            const promptToUse = randomizedPrompts[promptsUsed] || {prompt: 'SHOULD NOT EXIST', hint: 'Something went wrong.'};

            const builtPrompt = buildPrompt(promptToUse.prompt);

            newPromptQueue[i] = builtPrompt;

            if (promptToUse.hint)
                newHintQueue[i] = promptToUse.hint;

            promptsUsed += 1;
        }
        setPromptQueue(newPromptQueue);
        setHintQueue(newHintQueue);
    }

    useEffect(() => {
        setRandomBackgroundColors([...BACKGROUND_COLORS_DEFAULT].sort((a, b) => { return Math.random() - 0.5; }));
        createPromptQueue().then(() => setReadyToPlay(true));
    }, []);

    const returnToMainMenu = () => {
        router.push({pathname: "/", params: {players: players}});
    }

    const goToNextPrompt = () => {
        setHintVisible(false);
        setCurrentPrompt(currentPrompt + 1);
    }

    const backgroundColor = randomBackgroundColors[currentPrompt % randomBackgroundColors.length];

    const showHint = () => {
        setHintVisible(true);
    }

    const changeColors = () => {
        switch(selectedColorSet) {
            case 0:
                setRandomBackgroundColors([...BACKGROUND_COLORS_RAINBOW].sort((a, b) => { return Math.random() - 0.5; }));
                setSelectedColorSet(1);
                break;
            case 1:
                setRandomBackgroundColors([...BACKGROUND_COLORS_FUTURE].sort((a, b) => { return Math.random() - 0.5; }));
                setSelectedColorSet(2);
                break;
            case 2:
                setRandomBackgroundColors([...BACKGROUND_COLORS_DEADLY].sort((a, b) => { return Math.random() - 0.5; }));
                setSelectedColorSet(3);
                break;
            case 3:
                setRandomBackgroundColors([...BACKGROUND_COLORS_TRANS].sort((a, b) => { return Math.random() - 0.5; }));
                setSelectedColorSet(4);
                break;
            default:
                setRandomBackgroundColors([...BACKGROUND_COLORS_DEFAULT].sort((a, b) => { return Math.random() - 0.5; }));
                setSelectedColorSet(0);
        }
    }

    const colorButtonColor = [BACKGROUND_COLORS_DEFAULT[0], BACKGROUND_COLORS_RAINBOW[0], BACKGROUND_COLORS_FUTURE[0], BACKGROUND_COLORS_DEADLY[0], BACKGROUND_COLORS_TRANS[0]][selectedColorSet];

    return (
        <ThemedView style={{...styles.container, backgroundColor: backgroundColor}}>
            <SafeAreaView style={styles.safeArea}>
                <ThemedView style={{...styles.menuButtonContainer, backgroundColor: backgroundColor}}>
                    <Button
                        title="M"
                        onPress={returnToMainMenu} 
                        color={'#000000'}
                    />
                </ThemedView>

                 <ThemedView style={{...styles.colorButtonContainer, backgroundColor: backgroundColor}}>
                    <Pressable
                        onPress={changeColors} 
                        style={{backgroundColor: colorButtonColor, borderColor: '#000000', borderWidth: 2}}
                    >
                        <ColorLensIcon/>
                    </Pressable>
                </ThemedView>
                
          
                <ThemedView style={{...styles.promptContainer, backgroundColor: backgroundColor}}>
                    <ThemedText type="small" style={styles.prompt}>
                        {promptQueue[currentPrompt]}
                        {
                        hintQueue[currentPrompt] ?
                        <Pressable  style={styles.hintIconPressable} onPress={showHint}>
                            <HelpIcon />
                        </Pressable>
                        :
                        <></>
                        }
                    </ThemedText>
                    
                    
                </ThemedView>

                <ThemedView style={{...styles.buttonContainer, backgroundColor: backgroundColor}}>
                    {
                    readyToPlay ? 
                    <Button
                        title="Next Prompt"
                        onPress={goToNextPrompt}
                        color={'#000000'}
                    />
                    :
                    <Button
                        title="Next Prompt"
                        disabled
                    />
                    }
                </ThemedView>

                <ThemedView style={{...styles.hintContainer, backgroundColor: backgroundColor}}>
                    {
                    hintVisible ?
                    <ThemedText>
                        {hintQueue[currentPrompt]}
                    </ThemedText>
                    :
                    <></>
                    }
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
    },
    title: {
        textAlign: 'center',
    },
    promptContainer: {
        minHeight: '50vh',
        marginLeft: 70,
        marginRight: 70,
    },
    prompt: {
        marginTop: 100,
        marginBottom: 100,
        fontSize: 30,
        lineHeight: 40,
        textAlign: 'center',
    },
    buttonContainer: {
        maxWidth: '40vw',
        alignSelf: 'center',
    },
    menuButtonContainer: {
        alignSelf: 'flex-start',
        position: 'fixed',
        top: 20,
        left: 20,
    },
    hintContainer: {
        minHeight: '20vh'
    },
    hintIconPressable: {
        padding: 35,
    },
    colorButtonContainer: {
        alignSelf: 'flex-start',
        position: 'fixed',
        top: 20,
        right: 20,
    },
});