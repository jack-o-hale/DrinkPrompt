import { Pressable, Text } from "react-native";


type CustomButtonProps = {
    onPress?: () => any,
    title?: string,
    style?: {},
}

export default function CustomButton(props: CustomButtonProps) {

    const onPress = props.onPress ? props.onPress : () => {};

    return (
        <Pressable style={props.style} onPress={onPress}>
            <Text>
                {props.title ? props.title : ''}
            </Text>
        </Pressable>
    );
}
