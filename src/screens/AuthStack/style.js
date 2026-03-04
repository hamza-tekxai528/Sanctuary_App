import { Platform, StyleSheet } from 'react-native';
import {verticalScale, scale } from '../../utils/responsive';
import Theme from '../../lib/Theme.json';

const splashStles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoText: {
    fontSize: scale(40),
    fontFamily: 'UniversBold',
    color: Theme.Colors.secondary,
    fontWeight: '900',
    letterSpacing: scale(2),
  },
});

const loginstyle = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: scale(20),
    paddingTop: Platform.OS === 'ios' ? verticalScale(70) : verticalScale(40),
    paddingBottom: verticalScale(30),
  },
  logoSection: {
    marginBottom: verticalScale(60),
  },
  logoText: {
    fontSize: scale(36),
    fontFamily: 'UniversBold',
    color: Theme.Colors.secondary,
    fontWeight: '900',
  },
  titleSection: {
    marginBottom: verticalScale(35),
  },
  titleText: {
    fontSize: scale(30),
    fontFamily: 'UniversLight',
    color: Theme.Colors.secondary,
  },
  tabContainer: {
    flexDirection: 'row',
    marginBottom: verticalScale(30),
    gap: scale(15),
  },
  tab: {
    flex: 1,
    paddingVertical: verticalScale(12),
    borderRadius: scale(25),
    backgroundColor: Theme.Colors.white,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  activeTab: {
    backgroundColor: Theme.Colors.secondary,
    borderColor: Theme.Colors.secondary,
  },
  tabText: {
    fontSize: scale(16),
    fontFamily: 'Romie-Regular',
    color: Theme.Colors.secondary,
    fontWeight: '600',
  },
  activeTabText: {
    color: Theme.Colors.white,
  },
  formContainer: {
    marginBottom: verticalScale(30),
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Theme.Colors.white,
    borderRadius: Theme.borders.fullRadius,
    paddingHorizontal: scale(16),
    marginBottom: verticalScale(15),
    height: verticalScale(55),
    gap: scale(10),
    borderWidth: 1,
    borderColor: Theme.Colors.primary,
  },
  inputIcon: {
    marginRight: scale(10),
  },
  input: {
    flex: 1,
    fontSize: scale(16),
    fontFamily: 'Romie-Regular',
    color: Theme.Colors.secondary,
    padding: 0,
  },
  eyeIcon: {
    padding: scale(8),
    marginLeft: scale(8),
  },
  forgotContainer: {
    alignItems: 'flex-end',
    marginBottom: verticalScale(15),
    marginRight: scale(5),
  },
  forgotText: {
    fontSize: scale(14),
    fontFamily: 'Romie-Regular',
  },
  signInButton: {
    backgroundColor: Theme.Colors.secondary,
    borderRadius: Theme.borders.fullRadius,
    paddingVertical: verticalScale(16),
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: verticalScale(5),
  },
  signInButtonText: {
    fontSize: scale(18),
    fontFamily: 'Romie-Regular',
    color: Theme.Colors.white,
  },
  sendCodeButton: {
    backgroundColor: Theme.Colors.secondary,
    borderRadius: Theme.borders.fullRadius,
    paddingVertical: verticalScale(16),
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: verticalScale(30),
  },
  sendCodeButtonText: {
    fontSize: scale(18),
    fontFamily: 'Romie-Regular',
    color: Theme.Colors.white,
  },
  termsContainer: {
    position: 'absolute',
    bottom: verticalScale(60),
    left: scale(20),
    right: scale(20),
    alignItems: 'center',
    paddingHorizontal: scale(10),
  },
  termsText: {
    fontSize: scale(13),
    fontFamily: 'Romie-Regular',
    color: Theme.Colors.secondary,
    textAlign: 'center',
    lineHeight: scale(20),
  },
  termsLink: {
    textDecorationLine: 'underline',
    fontWeight: '600',
  },
});

const accountSetupStyle = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative',
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: scale(20),
    paddingTop: Platform.OS === 'ios' ? verticalScale(70) : verticalScale(40),
    paddingBottom: verticalScale(40),
  },
  logoSection: {
    marginBottom: verticalScale(30),
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(10),
  },
  logoText: {
    fontSize: scale(32),
    fontFamily: 'UniversBold',
    color: Theme.Colors.secondary,
  },
  stepIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: verticalScale(30),
    marginTop: verticalScale(30),
  },
  stepCircle: {
    width: scale(32),
    height: scale(32),
    borderRadius: scale(22),
    borderWidth: 1,
    borderColor: Theme.Colors.secondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  activeStep: {
    backgroundColor: Theme.Colors.secondary,
  },
  stepText: {
    fontSize: scale(16),
    fontFamily: 'UniversBold',
    color: Theme.Colors.secondary,
    fontWeight: '700',
  },
  activeStepText: {
    color: Theme.Colors.white,
  },
  stepLine: {
    width: scale(70),
    height: scale(2),
    backgroundColor: Theme.Colors.secondary,
    marginHorizontal: scale(15),
    opacity: 0.3,
  },
  stepContent: {
    marginBottom: verticalScale(30),
  },
  titleSection: {
    marginBottom: verticalScale(30),
  },
  titleText: {
    fontSize: scale(28),
    fontFamily: 'UniversRegular',
    color: Theme.Colors.secondary,
    marginBottom: verticalScale(8),
  },
  subtitleText: {
    fontSize: scale(14),
    fontFamily: 'UniversLight',
    color: Theme.Colors.secondary,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Theme.Colors.white,
    borderRadius: Theme.borders.fullRadius,
    paddingHorizontal: scale(16),
    marginBottom: verticalScale(15),
    height: verticalScale(55),
    borderWidth: 1,
    borderColor: Theme.Colors.primary,
  },
  inputIcon: {
    marginRight: scale(12),
  },
  input: {
    flex: 1,
    fontSize: scale(14),
    fontFamily: 'Romie-Regular',
    color: Theme.Colors.secondary,
    padding: 0,
  },
  dropdownButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Theme.Colors.white,
    borderRadius: Theme.borders.fullRadius,
    paddingHorizontal: scale(16),
    marginBottom: verticalScale(15),
    height: verticalScale(55),
    borderWidth: 1,
    borderColor: Theme.Colors.primary,
  },
  dropdownText: {
    flex: 1,
    fontSize: scale(16),
    fontFamily: 'Romie-Regular',
    color: Theme.Colors.secondary,
  },
  placeholderText: {
    color: '#999',
  },
  dropdownIcon: {
    marginLeft: scale(8),
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: scale(20),
  },
  modalContent: {
    backgroundColor: Theme.Colors.white,
    borderRadius: scale(15),
    maxHeight: verticalScale(250),
    width: '100%',
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(14),
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    justifyContent: 'space-between',
  },
  dropdownItemText: {
    fontSize: scale(15),
    fontFamily: 'Romie-Regular',
    color: Theme.Colors.secondary,
  },
  saveButton: {
    backgroundColor: Theme.Colors.secondary,
    borderRadius: Theme.borders.fullRadius,
    paddingVertical: verticalScale(16),
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: verticalScale(30),
  },
  saveButtonText: {
    fontSize: scale(18),
    fontFamily: 'Romie-Regular',
    color: Theme.Colors.white,
  },
  nextButton: {
    backgroundColor: Theme.Colors.secondary,
    borderRadius: Theme.borders.fullRadius,
    paddingVertical: verticalScale(16),
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: verticalScale(30),
  },
  nextButtonText: {
    fontSize: scale(18),
    fontFamily: 'Romie-Regular',
    color: Theme.Colors.white,
  },
  starRotationContainer: {
    position: 'absolute',
    top: verticalScale(120),
    right: scale(-40),
    zIndex: 1,
  },
  toggle: {
    width: scale(50),
    height: verticalScale(28),
    borderRadius: scale(14),
    padding: scale(2),
    justifyContent: 'center',
  },
  toggleThumb: {
    width: scale(24),
    height: verticalScale(24),
    borderRadius: scale(12),
    backgroundColor: Theme.Colors.white,
  },
});

const jobsStyle = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: scale(20),
    paddingTop: Platform.OS === 'ios' ? verticalScale(70) : verticalScale(40),
    paddingBottom: verticalScale(40),
  },
  logoSection: {
    marginBottom: verticalScale(30),
  },
  logoText: {
    fontSize: scale(32),
    fontFamily: 'UniversBold',
    color: Theme.Colors.secondary,
  },
  welcomeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: verticalScale(10),
    marginTop: verticalScale(30),
  },
  waveEmoji: {
    fontSize: scale(50),
    marginRight: scale(12),
  },
  welcomeText: {
    fontSize: scale(22),
    fontFamily: 'UniversRegular',
    color: Theme.Colors.secondary,
    fontWeight: '600',
  },
  descriptionText: {
    fontSize: scale(14),
    fontFamily: 'Romie-Regular',
    color: Theme.Colors.secondary,
    marginBottom: verticalScale(30),
    lineHeight: scale(20),
  },
  readySection: {
    marginBottom: verticalScale(30),
  },
  readyTitle: {
    fontSize: scale(18),
    fontFamily: 'UniversBold',
    color: Theme.Colors.secondary,
    fontWeight: '700',
    marginBottom: verticalScale(10),
  },
  readyDescription: {
    fontSize: scale(13),
    fontFamily: 'Romie-Regular',
    color: Theme.Colors.secondary,
    lineHeight: scale(20),
  },
  canDoSection: {
    backgroundColor: 'rgba(217, 185, 180, 0.3)',
    borderRadius: scale(15),
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(20),
    marginBottom: verticalScale(30),
  },
  canDoTitle: {
    fontSize: scale(18),
    fontFamily: 'UniversBold',
    color: Theme.Colors.secondary,
    fontWeight: '700',
    marginBottom: verticalScale(15),
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: verticalScale(12),
  },
  checkmark: {
    fontSize: scale(18),
    marginRight: scale(12),
    color: Theme.Colors.secondary,
  },
  featureText: {
    fontSize: scale(14),
    fontFamily: 'Romie-Regular',
    color: Theme.Colors.secondary,
  },
  goToJobsButton: {
    backgroundColor: Theme.Colors.secondary,
    borderRadius: Theme.borders.fullRadius,
    paddingVertical: verticalScale(16),
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: verticalScale(20),
  },
  goToJobsButtonText: {
    fontSize: scale(18),
    fontFamily: 'Romie-Regular',
    color: Theme.Colors.white,
  },
});

const otpStyle = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: scale(20),
    paddingTop: Platform.OS === 'ios' ? verticalScale(70) : verticalScale(40),
    paddingBottom: verticalScale(40),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: verticalScale(80),
    gap: scale(16),
  },

  backIcon: {
    fontSize: scale(24),
  },
  headerLogo: {
    fontSize: scale(28),
    fontFamily: 'UniversBold',
    color: Theme.Colors.secondary,
    flex: 1,
  },
  starIcon: {
    fontSize: scale(20),
    opacity: 0.3,
  },
  enterCodeTitle: {
    fontSize: scale(32),
    fontFamily: 'UniversRegular',
    color: Theme.Colors.secondary,
    marginBottom: verticalScale(10),
  },
  descriptionText: {
    fontSize: scale(15),
    fontFamily: 'Romie-Regular',
    color: Theme.Colors.secondary,
    marginBottom: verticalScale(35),
    lineHeight: scale(22),
  },
  otpContainer: {
    marginBottom: verticalScale(40),
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: scale(10),
  },
  otpBox: {
    width: scale(50),
    height: scale(60),
    borderWidth: 1,
    borderColor: Theme.Colors.primary,
    borderRadius: scale(12),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Theme.Colors.white,
  },
  otpBoxText: {
    fontSize: scale(24),
    fontFamily: 'Romie-Regular',
    color: Theme.Colors.secondary,
    fontWeight: '600',
  },
  otpInput: {
    borderColor: Theme.Colors.secondary,
    borderWidth: 2,
    borderRadius: scale(15),
    textInputStyle: {
      fontSize: scale(24),
      fontFamily: 'Romie-Regular',
      color: Theme.Colors.secondary,
      fontWeight: '600',
    },
  },
  verifyButton: {
    backgroundColor: '#999999',
    borderRadius: Theme.borders.fullRadius,
    paddingVertical: verticalScale(16),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: verticalScale(20),
  },
  verifyButtonText: {
    fontSize: scale(18),
    fontFamily: 'Romie-Regular',
    color: Theme.Colors.white,
  },
  resendContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  resendText: {
    fontSize: scale(16),
    fontFamily: 'Romie-Regular',
    color: Theme.Colors.secondary,
  },
  timerText: {
    fontSize: scale(14),
    fontFamily: 'Romie-Regular',
    color: Theme.Colors.secondary,
    marginBottom: verticalScale(20),
  },
});

const forgotFlowStyle = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: scale(20),
    paddingTop: Platform.OS === 'ios' ? verticalScale(70) : verticalScale(50),
    paddingBottom: verticalScale(40),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: verticalScale(40),
    gap: scale(16),
  },
  headerLogo: {
    fontSize: scale(36),
    fontFamily: 'UniversBold',
    color: Theme.Colors.secondary,
    fontWeight: '900',
    flex: 1,
  },
  titleSection: {
    marginBottom: verticalScale(30),
  },
  titleText: {
    fontSize: scale(28),
    fontFamily: 'UniversLight',
    color: Theme.Colors.secondary,
  },
  subtitleText: {
    fontSize: scale(14),
    fontFamily: 'Romie-Regular',
    color: Theme.Colors.secondary,
    marginTop: verticalScale(8),
    lineHeight: scale(20),
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Theme.Colors.white,
    borderRadius: Theme.borders.fullRadius,
    paddingHorizontal: scale(16),
    marginBottom: verticalScale(15),
    height: verticalScale(55),
    gap: scale(10),
    borderWidth: 1,
    borderColor: Theme.Colors.primary,
  },
  input: {
    flex: 1,
    fontSize: scale(16),
    fontFamily: 'Romie-Regular',
    color: Theme.Colors.secondary,
    padding: 0,
  },
  submitButton: {
    backgroundColor: Theme.Colors.secondary,
    borderRadius: Theme.borders.fullRadius,
    paddingVertical: verticalScale(16),
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: verticalScale(25),
  },
  submitButtonText: {
    fontSize: scale(18),
    fontFamily: 'Romie-Regular',
    color: Theme.Colors.white,
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: scale(20),
    marginBottom: verticalScale(24),
  },
  otpBox: {
    width: scale(70),
    height: verticalScale(70),
    borderWidth: 1,
    borderColor: Theme.Colors.primary,
    borderRadius: scale(12),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Theme.Colors.white,
  },
  otpBoxFocused: {
    borderColor: Theme.Colors.secondary,
    borderWidth: 2,
  },
  otpBoxText: {
    fontSize: scale(24),
    fontFamily: 'Romie-Regular',
    color: Theme.Colors.secondary,
    fontWeight: '600',
  },
  timerText: {
    fontSize: scale(14),
    fontFamily: 'Romie-Regular',
    color: Theme.Colors.secondary,
    marginBottom: verticalScale(20),
    textAlign: 'center',
  },
  resendContainer: {
    alignItems: 'center',
    marginBottom: verticalScale(24),
    marginTop:15
  },
  resendText: {
    fontSize: scale(16),
    fontFamily: 'Romie-Regular',
    color: Theme.Colors.secondary,
  },
  resendDisabled: {
    opacity: 0.5,
  },
});

export { splashStles, loginstyle, accountSetupStyle, jobsStyle, otpStyle, forgotFlowStyle };
