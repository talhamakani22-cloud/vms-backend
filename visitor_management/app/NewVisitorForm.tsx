import { CameraView, useCameraPermissions } from 'expo-camera';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useRef, useState } from 'react';
import { ActivityIndicator, Alert, Animated, Dimensions, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import GlassDropdown from '../components/GlassDropdown';
import { API_ENDPOINTS, getNetworkErrorMessage } from '../constants/api';
import { OCR_SPACE_API_KEY } from '../constants/ocr';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = SCREEN_WIDTH * 0.85;
const CARD_HEIGHT = CARD_WIDTH * 0.63;

export default function NewVisitorForm() {
  const [form, setForm] = useState({
    emiratesId: '',
    nameEn: '',
    nameAr: '',
    nationality: '',
    dob: '',
    gender: '',
    issueDate: '',
    expiryDate: '',
    picture: null as string | null,
    purposeOfVisit: '',
    remark: '',
  });
  const [loading, setLoading] = useState(false);
  const [emiratesIdError, setEmiratesIdError] = useState('');
  const [showCamera, setShowCamera] = useState(false);
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  const [countdown, setCountdown] = useState(3);
  const captureProgress = useRef(new Animated.Value(0)).current;
  const countdownIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [visitorError, setVisitorError] = useState('');

  const emiratesIdPattern = /^784-\d{4}-\d{7}-\d{1}$/;

  const validateEmiratesId = (value: string) => {
    if (!emiratesIdPattern.test(value)) {
      setEmiratesIdError('Format: 784-YYYY-NNNNNNN-N');
    } else {
      setEmiratesIdError('');
    }
  };

  const nationalityOptions = [
    { label: 'United Arab Emirates', value: 'UAE' },
    { label: 'India', value: 'India' },
    { label: 'Pakistan', value: 'Pakistan' },
    { label: 'Philippines', value: 'Philippines' },
    { label: 'Egypt', value: 'Egypt' },
    { label: 'Other', value: 'Other' },
  ];

  const genderOptions = [
    { label: 'Male', value: 'Male' },
    { label: 'Female', value: 'Female' },
    { label: 'Other', value: 'Other' },
  ];

  const normalizeDate = (value: string) => {
    const trimmed = value.trim();
    const slashMatch = trimmed.match(/^(\d{2})[\/-](\d{2})[\/-](\d{4})$/);
    if (slashMatch) return `${slashMatch[3]}-${slashMatch[2]}-${slashMatch[1]}`;
    const isoMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (isoMatch) return trimmed;
    return '';
  };

  const handleScanId = async () => {
    setVisitorError('');
    if (!cameraPermission?.granted) {
      const result = await requestCameraPermission();
      if (!result.granted) {
        Alert.alert('Camera permission required', 'Please allow camera access to scan Emirates ID.');
        return;
      }
    }
    captureProgress.setValue(0);
    setCountdown(3);
    setShowCamera(true);
  };

  const handleCameraReady = () => {
    let count = 3;
    setCountdown(count);
    captureProgress.setValue(0);
    Animated.timing(captureProgress, {
      toValue: 1,
      duration: 3000,
      useNativeDriver: false,
    }).start();
    countdownIntervalRef.current = setInterval(() => {
      count -= 1;
      setCountdown(count);
      if (count <= 0) {
        if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
        triggerCapture();
      }
    }, 1000);
  };

  const cancelCamera = () => {
    if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
    captureProgress.stopAnimation();
    setShowCamera(false);
  };

  const triggerCapture = async () => {
    try {
      if (!cameraRef.current) return;
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.9 });
      setShowCamera(false);
      if (photo?.uri) processImage(photo.uri);
    } catch {
      setShowCamera(false);
      setVisitorError('Failed to capture image. Please try again.');
    }
  };

  const extractTextFromImage = async (imageUri: string, language = 'eng') => {
    if (!OCR_SPACE_API_KEY) {
      throw new Error('OCR key is missing. Set EXPO_PUBLIC_OCR_SPACE_API_KEY in your environment.');
    }
    const body = new FormData();
    body.append('apikey', OCR_SPACE_API_KEY);
    body.append('language', language);
    body.append('isTable', 'false');
    body.append('OCREngine', '2');
    body.append('file', { uri: imageUri, name: 'emirates-id.jpg', type: 'image/jpeg' } as any);
    const response = await fetch('https://api.ocr.space/parse/image', { method: 'POST', body });
    if (!response.ok) throw new Error('OCR request failed.');
    const data = await response.json();
    if (data.IsErroredOnProcessing) return '';
    return data?.ParsedResults?.[0]?.ParsedText || '';
  };

  const translateNameToArabic = async (text: string) => {
    if (!text.trim()) return;
    try {
      const res = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|ar`);
      const data = await res.json();
      const raw = data?.responseData?.translatedText || '';
      let decoded = raw;
      try { decoded = decodeURIComponent(raw); } catch { decoded = raw; }
      const clean = decoded.replace(/%20/g, ' ').replace(/[^\u0600-\u06FF\s]/g, '').trim();
      if (clean) setForm(f => ({ ...f, nameAr: clean }));
    } catch { /* silent fail */ }
  };

  const extractArabicName = (arabicText: string): string => {
    const arabicLineRegex = /[\u0600-\u06FF][\u0600-\u06FF\s]{4,}/g;
    const matches = arabicText.match(arabicLineRegex) || [];
    if (matches.length === 0) return '';
    return matches.map(m => m.trim()).filter(Boolean).reduce((a, b) => (b.length > a.length ? b : a), '');
  };

  const parseEmiratesData = (text: string) => {
    const emiratesIdMatch = text.match(/784-\d{4}-\d{7}-\d/);
    const dates = text.match(/\d{2}[\/-]\d{2}[\/-]\d{4}/g) || [];
    let name = '';
    const upperMatches = text.match(/[A-Z][A-Z ]{5,}/g);
    if (upperMatches && upperMatches.length > 0) name = upperMatches.reduce((a, b) => (b.length > a.length ? b : a), '');
    let nationality = '';
    const natMatch = text.match(/NATIONALITY[\s:]*([A-Za-z ]+)/i);
    if (natMatch) nationality = natMatch[1].trim();
    let gender = '';
    const genderMatch = text.match(/Sex[\s:]*([MF])/i);
    if (genderMatch) gender = genderMatch[1].toUpperCase() === 'M' ? 'Male' : 'Female';
    return { emiratesId: emiratesIdMatch ? emiratesIdMatch[0] : '', nameEn: name, nationality, dob: dates[0] || '', issueDate: dates[1] || '', expiryDate: dates[2] || '', gender };
  };

  const parseIDCardText = (text: string) => {
    const emiratesIdMatch = text.match(/ID Number[^\d]*(\d{3}-\d{4}-\d{7}-\d)/i);
    const nameMatch = text.match(/Name[^\n:]*[:\s]+([A-Za-z ]+)/i);
    const dobMatch = text.match(/Date of Birth[^\d]*(\d{2}\/\d{2}\/\d{4})/i);
    const nationalityMatch = text.match(/Nationality[^\n:]*[:\s]+([A-Za-z ]+)/i);
    const issueDateMatch = text.match(/Issuing Date[^\d]*(\d{2}\/\d{2}\/\d{4})/i);
    const expiryDateMatch = text.match(/Expiry Date[^\d]*(\d{2}\/\d{2}\/\d{4})/i);
    const genderMatch = text.match(/Sex[^\n:]*[:\s]+([MF])/i);
    return {
      emiratesId: emiratesIdMatch ? emiratesIdMatch[1].trim() : '',
      nameEn: nameMatch ? nameMatch[1].trim() : '',
      dob: dobMatch ? dobMatch[1].replace(/\//g, '-') : '',
      nationality: nationalityMatch ? nationalityMatch[1].trim() : '',
      issueDate: issueDateMatch ? issueDateMatch[1].replace(/\//g, '-') : '',
      expiryDate: expiryDateMatch ? expiryDateMatch[1].replace(/\//g, '-') : '',
      gender: genderMatch ? (genderMatch[1].toUpperCase() === 'M' ? 'Male' : 'Female') : '',
    };
  };

  const processImage = async (imageUri: string) => {
    try {
      setLoading(true);
      const [rawText, arabicText] = await Promise.all([
        extractTextFromImage(imageUri, 'eng'),
        extractTextFromImage(imageUri, 'ara'),
      ]);
      if (!rawText?.trim()) throw new Error('No text detected. Try capturing the card in better light.');
      const parsedPrimary = parseIDCardText(rawText);
      const parsedFallback = parseEmiratesData(rawText);
      const nameAr = extractArabicName(arabicText);
      const mappedData = {
        emiratesId: parsedPrimary.emiratesId || parsedFallback.emiratesId || '',
        nameEn: parsedPrimary.nameEn || parsedFallback.nameEn || '',
        nameAr,
        nationality: parsedPrimary.nationality || parsedFallback.nationality || '',
        dob: normalizeDate(parsedPrimary.dob || parsedFallback.dob || ''),
        issueDate: normalizeDate(parsedPrimary.issueDate || parsedFallback.issueDate || ''),
        expiryDate: normalizeDate(parsedPrimary.expiryDate || parsedFallback.expiryDate || ''),
        gender: parsedPrimary.gender || parsedFallback.gender || '',
      };
      const hasAnyData = Object.values(mappedData).some(Boolean);
      if (!hasAnyData) throw new Error('Could not parse Emirates ID fields. Please retake the photo.');
      setForm(prev => ({
        ...prev,
        emiratesId: mappedData.emiratesId || prev.emiratesId,
        nameEn: mappedData.nameEn || prev.nameEn,
        nameAr: mappedData.nameAr || prev.nameAr,
        nationality: mappedData.nationality || prev.nationality,
        dob: mappedData.dob || prev.dob,
        issueDate: mappedData.issueDate || prev.issueDate,
        expiryDate: mappedData.expiryDate || prev.expiryDate,
        gender: mappedData.gender || prev.gender,
        picture: imageUri,
      }));
      if (mappedData.emiratesId) validateEmiratesId(mappedData.emiratesId);
      Alert.alert('Scan complete', 'ID data captured and fields were auto-filled.');
    } catch (error: any) {
      setVisitorError(error?.message || 'Failed to scan Emirates ID.');
    } finally {
      setLoading(false);
    }
  };

  const progressWidth = captureProgress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });

  return (
    <LinearGradient colors={["#0f0c29", "#302b63", "#24243e"]} style={styles.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>

      {/* Auto-Capture Camera Modal */}
      <Modal visible={showCamera} animationType="slide" statusBarTranslucent>
        <View style={styles.cameraContainer}>
          <CameraView ref={cameraRef} style={StyleSheet.absoluteFill} facing="back" onCameraReady={handleCameraReady} />

          {/* Dimmed overlay with card cutout */}
          <View style={styles.overlay} pointerEvents="none">
            <View style={[styles.dimRegion, { flex: 1 }]} />
            <View style={{ flexDirection: 'row' }}>
              <View style={[styles.dimRegion, { width: (SCREEN_WIDTH - CARD_WIDTH) / 2, height: CARD_HEIGHT }]} />
              <View style={[styles.cardFrame, { width: CARD_WIDTH, height: CARD_HEIGHT }]}>
                <View style={[styles.corner, styles.topLeft]} />
                <View style={[styles.corner, styles.topRight]} />
                <View style={[styles.corner, styles.bottomLeft]} />
                <View style={[styles.corner, styles.bottomRight]} />
              </View>
              <View style={[styles.dimRegion, { width: (SCREEN_WIDTH - CARD_WIDTH) / 2, height: CARD_HEIGHT }]} />
            </View>
            <View style={[styles.dimRegion, { flex: 1 }]} />
          </View>

          {/* Instructions and countdown */}
          <View style={styles.cameraUI} pointerEvents="none">
            <Text style={styles.cameraInstruction}>Place your ID card within the frame</Text>
            <Text style={styles.countdownText}>{countdown > 0 ? String(countdown) : '📸'}</Text>
            <View style={styles.progressBarBg}>
              <Animated.View style={[styles.progressBarFill, { width: progressWidth }]} />
            </View>
            <Text style={styles.autoCaptureHint}>Auto-capturing in {countdown}s...</Text>
          </View>

          <TouchableOpacity style={styles.cancelCameraBtn} onPress={cancelCamera}>
            <Text style={styles.cancelCameraText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </Modal>

      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>New Visitor Form</Text>
        {visitorError ? <Text style={{ color: 'red', marginBottom: 8 }}>{visitorError}</Text> : null}

        <Text style={styles.label}>Emirates ID</Text>
        <TextInput
          style={[styles.input, emiratesIdError ? { borderColor: 'red', borderWidth: 1 } : null]}
          placeholder="784-YYYY-NNNNNNN-N"
          value={form.emiratesId}
          onChangeText={v => { setForm(f => ({ ...f, emiratesId: v })); validateEmiratesId(v); }}
          keyboardType="numbers-and-punctuation"
          maxLength={18}
          numberOfLines={1}
          multiline={false}
        />
        {emiratesIdError ? <Text style={{ color: 'red', marginBottom: 8 }}>{emiratesIdError}</Text> : null}

        <Text style={styles.label}>Name (English)</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter name in English"
          value={form.nameEn}
          onChangeText={v => setForm(f => ({ ...f, nameEn: v }))}
          onBlur={() => translateNameToArabic(form.nameEn)}
        />

        <Text style={styles.label}>Name (Arabic)</Text>
        <TextInput style={[styles.input, { textAlign: 'right' }]} placeholder="أدخل الاسم بالعربية" value={form.nameAr} onChangeText={v => setForm(f => ({ ...f, nameAr: v }))} />

        <GlassDropdown label="Nationality" selectedValue={form.nationality} onValueChange={(v: string) => setForm(f => ({ ...f, nationality: v }))} options={nationalityOptions} />
        <TextInput style={styles.input} placeholder="Or type nationality" value={form.nationality} onChangeText={v => setForm(f => ({ ...f, nationality: v }))} />

        <Text style={styles.label}>Date of Birth</Text>
        <TextInput style={styles.input} placeholder="YYYY-MM-DD" value={form.dob} onChangeText={v => setForm(f => ({ ...f, dob: v }))} />

        <GlassDropdown label="Gender" selectedValue={form.gender} onValueChange={(v: string) => setForm(f => ({ ...f, gender: v }))} options={genderOptions} />
        <TextInput style={styles.input} placeholder="Or type gender" value={form.gender} onChangeText={v => setForm(f => ({ ...f, gender: v }))} />

        <Text style={styles.label}>Issue Date</Text>
        <TextInput style={styles.input} placeholder="YYYY-MM-DD" value={form.issueDate} onChangeText={v => setForm(f => ({ ...f, issueDate: v }))} />

        <Text style={styles.label}>Expiry Date</Text>
        <TextInput style={styles.input} placeholder="YYYY-MM-DD" value={form.expiryDate} onChangeText={v => setForm(f => ({ ...f, expiryDate: v }))} />

        <TouchableOpacity style={[styles.button, { backgroundColor: '#2196F3', marginBottom: 12 }]} onPress={handleScanId}>
          <Text style={styles.buttonText}>📷  Scan ID (Auto-Capture)</Text>
        </TouchableOpacity>

        {loading && (
          <View style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.4)', alignItems: 'center', justifyContent: 'center', zIndex: 10 }}>
            <ActivityIndicator size="large" color="#fff" />
            <Text style={{ color: '#fff', marginTop: 12 }}>Processing ID...</Text>
          </View>
        )}

        <Text style={styles.label}>Purpose of Visit</Text>
        <TextInput style={styles.input} placeholder="Enter purpose of visit" value={form.purposeOfVisit} onChangeText={v => setForm(f => ({ ...f, purposeOfVisit: v }))} />

        <Text style={styles.label}>Remark</Text>
        <TextInput style={styles.input} placeholder="Enter remark (optional)" value={form.remark} onChangeText={v => setForm(f => ({ ...f, remark: v }))} />

        <TouchableOpacity style={styles.button} onPress={async () => {
          setVisitorError('');
          if (!form.emiratesId || !form.nameEn || !form.nationality || !form.dob || !form.gender || !form.issueDate || !form.expiryDate || !form.purposeOfVisit) {
            Alert.alert('Missing Fields', 'All fields except remark are required.'); return;
          }
          if (!emiratesIdPattern.test(form.emiratesId)) {
            setEmiratesIdError('Format: 784-YYYY-NNNNNNN-N');
            Alert.alert('Invalid Emirates ID', 'Format must be: 784-YYYY-NNNNNNN-N');
            return;
          }
                      setLoading(true);
          setEmiratesIdError('');
          try {
                        const response = await fetch(API_ENDPOINTS.visitors, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ emiratesId: form.emiratesId, fullNameEnglish: form.nameEn, fullNameArabic: form.nameAr, nationality: form.nationality, dateOfBirth: form.dob, gender: form.gender, issueDate: form.issueDate, expiryDate: form.expiryDate, purposeOfVisit: form.purposeOfVisit, remark: form.remark })
            });
            if (!response.ok) {
              let detail = '';
              try { const body = await response.json(); detail = body?.message || body?.error || JSON.stringify(body); } catch {}
              throw new Error(`Server error ${response.status}${detail ? ': ' + detail : ''}`);
            }
            Alert.alert('Success', 'Visitor submitted successfully!');
          } catch (err: unknown) {
            const message = getNetworkErrorMessage(err, 'Visitor submission');
            Alert.alert('Submission Failed', message);
            setVisitorError(message);
          } finally {
            setLoading(false);
          }
        }}>
          <Text style={styles.buttonText}>Submit</Text>
        </TouchableOpacity>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  container: { flexGrow: 1, padding: 24, paddingTop: 40 },
  title: { fontSize: 24, fontWeight: '700', color: '#f0f0f8', marginBottom: 16 },
  input: { backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 12, padding: 14, color: '#f0f0f8', fontSize: 16, marginBottom: 12 },
  label: { color: '#f0f0f8', fontSize: 15, fontWeight: '500', marginBottom: 4, marginTop: 8 },
  button: { backgroundColor: '#6c63ff', borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 16 },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  cameraContainer: { flex: 1, backgroundColor: '#000' },
  overlay: { ...StyleSheet.absoluteFillObject, flexDirection: 'column' },
  dimRegion: { backgroundColor: 'rgba(0,0,0,0.6)' },
  cardFrame: { borderRadius: 12, overflow: 'visible' },
  corner: { position: 'absolute', width: 24, height: 24, borderColor: '#00e5ff', borderWidth: 3 },
  topLeft: { top: 0, left: 0, borderRightWidth: 0, borderBottomWidth: 0, borderTopLeftRadius: 6 },
  topRight: { top: 0, right: 0, borderLeftWidth: 0, borderBottomWidth: 0, borderTopRightRadius: 6 },
  bottomLeft: { bottom: 0, left: 0, borderRightWidth: 0, borderTopWidth: 0, borderBottomLeftRadius: 6 },
  bottomRight: { bottom: 0, right: 0, borderLeftWidth: 0, borderTopWidth: 0, borderBottomRightRadius: 6 },
  cameraUI: { position: 'absolute', bottom: 120, left: 0, right: 0, alignItems: 'center' },
  cameraInstruction: { color: '#fff', fontSize: 16, fontWeight: '600', marginBottom: 12, textShadowColor: '#000', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 4 },
  countdownText: { color: '#00e5ff', fontSize: 56, fontWeight: '800', marginBottom: 12 },
  progressBarBg: { width: CARD_WIDTH, height: 6, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 3, overflow: 'hidden', marginBottom: 8 },
  progressBarFill: { height: 6, backgroundColor: '#00e5ff', borderRadius: 3 },
  autoCaptureHint: { color: 'rgba(255,255,255,0.7)', fontSize: 13 },
  cancelCameraBtn: { position: 'absolute', bottom: 40, alignSelf: 'center', backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 24, paddingHorizontal: 32, paddingVertical: 14 },
  cancelCameraText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
