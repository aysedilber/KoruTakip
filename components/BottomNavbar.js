import React from 'react';
import { View, Text, StyleSheet, Pressable} from 'react-native';
import { MaterialCommunityIcons } from "@expo/vector-icons";

const BottomNavbar = ({ onMenuPress, onAlarmPress, darkMode = false }) => {
    const iconColor = darkMode ? '#ccc' : '#444';
    const backgroundColor = darkMode ? '#2a2a2a' : '#fff';
    const borderColor = darkMode ? '#444' : '#eee';
    
    return(
        <View style={[styles.navbar, { backgroundColor, borderTopColor: borderColor }]}>
            <Pressable>
                <MaterialCommunityIcons name="message-text-outline" size={35} color={iconColor} />
            </Pressable>

            <Pressable onPress={onMenuPress}>
                <MaterialCommunityIcons name="menu" size={35} color={iconColor} />
            </Pressable>
            
            <Pressable onPress={onAlarmPress}>
                <MaterialCommunityIcons name="alert-plus-outline" size={35} color={iconColor} />
            </Pressable>
        </View>
    )
}

const styles =StyleSheet.create({
    navbar: {
        position: 'absolute',
        bottom: 0,
        width: '100%',
        height: 80,
        backgroundColor: '#fff',
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',

        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,

        shadowColor: "#000",
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.05,
        shadowRadius: 6,

        borderTopWidth: 1,
        borderTopColor: '#eee',
    }
})

export default BottomNavbar;