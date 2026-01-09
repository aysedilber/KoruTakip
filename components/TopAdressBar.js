import React, { useState } from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { TextInput } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";


const TopAdressBar = ({ 
    darkMode = false, 
    activeFarmName = null,
    searchValue = '',
    onSearchChange = () => {},
    onSearch = () => {},
    onAddFarm = () => {},
    onFarmSelect = () => {},
}) => {
    const iconColor = darkMode ? '#fff' : '#000';
    const backgroundColor = darkMode ? 'rgba(42, 42, 42, 0.95)' : '#ffffffca';
    const inputBg = darkMode ? '#333' : 'transparent';
    const inputText = darkMode ? '#fff' : '#000';
    const buttonBg = darkMode ? '#444' : '#eee';
    
    return(
        <View style={[styles.container, { backgroundColor }]}>
            <Pressable onPress={onFarmSelect}>
                <MaterialCommunityIcons name="map-marker-outline" size={25} color={iconColor} />
            </Pressable>

            <TextInput 
                style={[styles.input, { backgroundColor: inputBg, color: inputText }]} 
                placeholder={activeFarmName || "Ahır Konumu"}
                placeholderTextColor={darkMode ? '#999' : '#666'}
                value={searchValue}
                onChangeText={onSearchChange}
                onSubmitEditing={onSearch}
                returnKeyType="search"
            />

            <Pressable 
                style={[styles.button, { backgroundColor: buttonBg }]}
                onPress={onSearch}
            >
                <MaterialCommunityIcons name="magnify" size={25} color={iconColor} />
            </Pressable>

            <Pressable 
                style={[styles.button, { backgroundColor: buttonBg }]}
                onPress={onAddFarm}
            >
                <MaterialCommunityIcons name="plus" size={25} color={iconColor} />
            </Pressable>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        height: 55,
        top: 50,
        left: 10,
        right: 10,
        backgroundColor: '#ffffffca',
        padding: 10,
        borderRadius: 30,
        flexDirection: 'row',
        alignItems: 'center',

        shadowColor: "#000",
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.2,
        shadowRadius: 6,
            
        elevation: 4,
    },
    input: {
        flex: 1, /* boş olan her yeri ben kaplarım mantığı (esneklik) */
        fontSize: 20,
        paddingHorizontal: 10,
    },
    button: {
        paddingHorizontal: 10,
        paddingVertical: 5,
        marginLeft: 6,
        backgroundColor: '#eee',
        borderRadius: 20,
    },
})

export default TopAdressBar;