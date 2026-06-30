import React, { useState } from 'react';
import { View, Button, Text, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';

// 1. Define your TypeScript interfaces
interface UploadResponse {
  success: boolean;
  fileUrl?: string;
  error?: string;
}

interface ResourceUploaderProps {
  courseId: string;
}

export default function ResourceUploader({ courseId }: ResourceUploaderProps) {
  // Store the selected file asset using Expo's built-in type
  const [selectedFile, setSelectedFile] = useState<DocumentPicker.DocumentPickerAsset | null>(null);
  const [isUploading, setIsUploading] = useState<boolean>(false);

  // 2. Handle Document Selection
  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: [
          'application/pdf',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // DOCX
          'application/vnd.openxmlformats-officedocument.presentationml.presentation', // PPTX
        ],
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setSelectedFile(result.assets[0]);
      }
    } catch (error) {
      console.error('Error picking document:', error);
      Alert.alert('Error', 'Failed to pick document.');
    }
  };

  // 3 & 4. Handle FormData creation and Upload
  const handleUpload = async () => {
    if (!selectedFile) {
      Alert.alert('No file', 'Please select a file first.');
      return;
    }

    setIsUploading(true);

    try {
      const formData = new FormData();

      // TypeScript Hack for React Native: 
      // TS expects standard Web FormData (string or Blob). 
      // React Native requires an object with uri, name, and type. We use 'any' to bypass the TS error.
      formData.append('file', {
        uri: selectedFile.uri,
        name: selectedFile.name,
        type: selectedFile.mimeType || 'application/octet-stream',
      } as any);

      // Append metadata
      formData.append('courseId', courseId);
      
      // Replace this URL with your actual backend endpoint!
      const response = await fetch('https://your-api.com/upload-resource', {
        method: 'POST',
        body: formData,
        headers: {
          'Accept': 'application/json',
          // 'Authorization': `Bearer ${userToken}`, // Uncomment when you add auth
        },
      });

      const result: UploadResponse = await response.json();

      if (response.ok && result.success) {
        Alert.alert('Success!', 'File uploaded successfully.');
        setSelectedFile(null); // Reset the picker
        console.log('Live URL:', result.fileUrl);
      } else {
        Alert.alert('Upload Failed', result.error || 'Something went wrong.');
      }
    } catch (error) {
      console.error('Upload error:', error);
      Alert.alert('Error', 'Network error during upload.');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Button title="Select Academic File" onPress={pickDocument} disabled={isUploading} />
      
      {selectedFile && (
        <View style={styles.fileInfo}>
          <Text style={styles.fileName}>Selected: {selectedFile.name}</Text>
          <Text style={styles.fileSize}>
            Size: {selectedFile.size ? (selectedFile.size / 1024 / 1024).toFixed(2) : 0} MB
          </Text>
          
          {isUploading ? (
            <ActivityIndicator size="large" color="#0000ff" style={{ marginTop: 10 }} />
          ) : (
            <Button title="Upload File" onPress={handleUpload} color="green" />
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#f9f9f9',
    borderRadius: 10,
    margin: 10,
  },
  fileInfo: {
    marginTop: 20,
    padding: 10,
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  fileName: {
    fontWeight: 'bold',
    marginBottom: 5,
  },
  fileSize: {
    color: '#666',
    marginBottom: 15,
  },
});