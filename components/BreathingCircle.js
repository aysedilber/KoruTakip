import React, { useEffect, useRef} from 'react';
import { View, Animated, StyleSheet } from 'react-native';

const BreathingCircle = () => {

  const opacity = useRef(new Animated.Value(0.6)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([ /* Sırayla */
        Animated.timing(opacity, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.6,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start(); /* .start() olmazsa hiçbir animasyon çalışmaz loop başlatır*/
  }, []);


  return (
    /* Animated.View => animasyon uygulanabilen View */
    <Animated.View style={{ opacity }}>
      <View style={styles.circle} />
    </Animated.View>
  );
};

const styles = StyleSheet.create({ /* Stil objesi oluşturduk */
  circle: {
    width: 30,
    height: 30,
    borderRadius: 50,
    backgroundColor: 'rgba(255,0,0,0.7)',
  },
});

export default BreathingCircle; 
/* 
Bu component'i başka dosyalarda da 
kullanabilmek için bu tanımlama yapılır */

/* useEffect(..., [dependency]) ==> Dependency array
-useEffect'in ne zaman çalışacağını belirler.

-Eğer boş bir array verilirse, useEffect sadece bileşen
ilk kez render edildiğinde çalışır. Bu kodu SADECE BİR KERE,
component ekrana ilk geldiğinde çalıştır demektir. 

-Eğer dependency array yoksa her render'da çalışır.

-Eğer dependency array içinde bir veya daha fazla 
değişken varsa, useEffect sadece bu değişkenlerden
biri değiştiğinde çalışır.
*/

/*
useNativeDriver: true
-Animasyonun performansını artırmak için kullanılır.

-Animasyonun ana iş parçacığı yerine cihazın yerel
grafik işleme birimi (GPU) tarafından işlenmesini sağlar.

-Bu, özellikle karmaşık animasyonlarda daha akıcı
bir deneyim sunar. 

-Animasyonu Javascript yerine telefonun native tarafında
çalıştırır.

- useNativeDriver yalnızca belirli stillerle çalışır,
örneğin: opacity, transform gibi.

- Diğer stillerle kullanıldığında hata verebilir. Örneğin
backgroundColor, width, height, borderRadius ile kullanılamaz.
*/