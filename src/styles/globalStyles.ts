import { StyleSheet } from 'react-native';
import { COLORS, FONT_SIZES, SPACING, FONTS } from '../utils/constants';

export const globalStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.purple50,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  spaceBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  // Text styles
  title: {
    fontSize: FONT_SIZES.xxxl,
    fontFamily: FONTS.bold,
    color: COLORS.gray800,
    textAlign: 'center',
    marginBottom: SPACING.lg,
  },
  subtitle: {
    fontSize: FONT_SIZES.xl,
    fontFamily: FONTS.regular,
    color: COLORS.gray800,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  body: {
    fontSize: FONT_SIZES.md,
    fontFamily: FONTS.regular,
    color: COLORS.gray800,
    lineHeight: 24,
  },
  bodyLight: {
    fontSize: FONT_SIZES.md,
    fontFamily: FONTS.light,
    color: COLORS.gray600,
    lineHeight: 24,
  },
  // Button styles (modern)
  button: {
    backgroundColor: COLORS.purple500,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 140,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 6,
  },
  buttonSecondary: {
    backgroundColor: COLORS.teal500,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 140,
  },
  buttonText: {
    color: COLORS.white,
    fontSize: FONT_SIZES.md,
    fontFamily: FONTS.bold,
  },
  buttonDisabled: {
    backgroundColor: COLORS.gray600,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 140,
  },
  // Card styles
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: SPACING.lg,
    marginVertical: SPACING.sm,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.06,
    shadowRadius: 18,
    elevation: 10,
  },
  // Timer specific styles
  timerDisplay: {
    fontSize: FONT_SIZES.display,
    fontFamily: FONTS.bold,
    color: COLORS.gray800,
    textAlign: 'center',
    marginVertical: SPACING.lg,
    letterSpacing: 1,
  },
  modeIndicator: {
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    borderRadius: 999,
    alignSelf: 'center',
    marginBottom: SPACING.lg,
  },
  modeText: {
    color: COLORS.white,
    fontSize: FONT_SIZES.md,
    fontFamily: FONTS.bold,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
});