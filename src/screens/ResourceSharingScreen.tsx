import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity, 
  Platform,
  StatusBar
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// 👇 IMPORTANT: Make sure this path matches where you saved your uploader!
// If they are in the same folder, this is correct.
import ResourceUploader from './ResourceUploader'; 

// --- MOCK DATA ---
// This represents the files students have already shared
const INITIAL_RESOURCES = [
  {
    id: '1',
    fileName: 'CS301_Midterm_Study_Guide.pdf',
    uploader: 'Prof. Anderson',
    size: '2.4 MB',
    date: 'Oct 12, 2026',
    type: 'pdf',
  },
  {
    id: '2',
    fileName: 'Physics_II_Formula_Sheet.docx',
    uploader: 'Engineering Study Group',
    size: '1.1 MB',
    date: 'Oct 10, 2026',
    type: 'doc',
  },
  {
    id: '3',
    fileName: 'Chapter_4_Psychology_Notes.pptx',
    uploader: 'Sarah Jenkins',
    size: '5.7 MB',
    date: 'Oct 08, 2026',
    type: 'ppt',
  }
];

export default function ResourceSharingScreen() {
  const [resources, setResources] = useState(INITIAL_RESOURCES);

  // A helper function to render an icon based on file type
  const getFileIcon = (type: string) => {
    switch(type) {
      case 'pdf': return '📕';
      case 'doc': return '📘';
      case 'ppt': return '📙';
      default: return '📄';
    }
  };

  const renderResourceItem = ({ item }: { item: typeof INITIAL_RESOURCES[0] }) => (
    <View style={styles.resourceCard}>
      <View style={styles.resourceHeader}>
        <Text style={styles.fileIcon}>{getFileIcon(item.type)}</Text>
        <View style={styles.fileInfo}>
          <Text style={styles.fileName} numberOfLines={1}>{item.fileName}</Text>
          <Text style={styles.fileMeta}>
            Shared by {item.uploader} • {item.date}
          </Text>
        </View>
      </View>
      
      <View style={styles.resourceFooter}>
        <Text style={styles.fileSize}>{item.size}</Text>
        <TouchableOpacity style={styles.downloadButton}>
          <Text style={styles.downloadButtonText}>⬇️ Download</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.container}>
        
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Course Resources</Text>
          <Text style={styles.headerSubtitle}>CS301 - Intro to Computer Science</Text>
        </View>

        {/* Your Uploader Component! */}
        {/* We are passing "CS301" as the courseId prop that your component requires */}
        <View style={styles.uploaderSection}>
          <Text style={styles.sectionTitle}>Share a Resource</Text>
          <ResourceUploader courseId="CS301" />
        </View>

        {/* List of Shared Files */}
        <View style={styles.listSection}>
          <Text style={styles.sectionTitle}>Available Files</Text>
          <FlatList
            data={resources}
            keyExtractor={(item) => item.id}
            renderItem={renderResourceItem}
            contentContainerStyle={styles.listContainer}
            showsVerticalScrollIndicator={false}
          />
        </View>

      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { 
    flex: 1, 
    backgroundColor: '#fff', 
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 
  },
  container: { 
    flex: 1, 
    backgroundColor: '#f4f4f9' 
  },
  header: {
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderColor: '#eee',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#666',
    marginTop: 5,
  },
  uploaderSection: {
    marginTop: 15,
    paddingHorizontal: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
    marginLeft: 5,
  },
  listSection: {
    flex: 1,
    marginTop: 20,
    paddingHorizontal: 15,
  },
  listContainer: {
    paddingBottom: 20,
  },
  resourceCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  resourceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  fileIcon: {
    fontSize: 32,
    marginRight: 15,
  },
  fileInfo: {
    flex: 1,
  },
  fileName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  fileMeta: {
    fontSize: 13,
    color: '#888',
  },
  resourceFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderColor: '#f0f0f5',
    paddingTop: 12,
  },
  fileSize: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  downloadButton: {
    backgroundColor: '#e6f2ff',
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 20,
  },
  downloadButtonText: {
    color: '#007BFF',
    fontWeight: 'bold',
    fontSize: 14,
  },
});