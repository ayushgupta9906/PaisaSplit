import { StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Provider } from 'react-redux';
import { store } from './src/store';
import Navigation from './src/navigation';

export default function App() {
  console.log('--- APP INITIALIZING ---');
  return (
    <Provider store={store}>
      <Navigation />
      <StatusBar style="light" />
    </Provider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
