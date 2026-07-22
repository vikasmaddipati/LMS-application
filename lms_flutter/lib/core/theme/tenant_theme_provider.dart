import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

class TenantThemeProvider {
  /// Builds a dynamic ThemeData based on the JSON payload from the backend.
  static ThemeData buildTheme(Map<String, dynamic>? themeConfig) {
    if (themeConfig == null || themeConfig.isEmpty) {
      // Default fallback theme
      return ThemeData(
        colorScheme: ColorScheme.fromSeed(seedColor: Colors.blue),
        useMaterial3: true,
      );
    }

    // Extract colors, parsing from hex (e.g. #FF5733 or #AARRGGBB)
    final primaryHex = themeConfig['primaryColor'] as String?;
    final secondaryHex = themeConfig['secondaryColor'] as String?;
    final fontString = themeConfig['fontFamily'] as String?;

    Color primaryColor = Colors.blue;
    if (primaryHex != null) {
      primaryColor = _hexToColor(primaryHex);
    }

    Color secondaryColor = Colors.blueAccent;
    if (secondaryHex != null) {
      secondaryColor = _hexToColor(secondaryHex);
    }

    final colorScheme = ColorScheme.fromSeed(
      seedColor: primaryColor,
      primary: primaryColor,
      secondary: secondaryColor,
    );

    // Default to Inter if font is not specified or unavailable in google_fonts via dynamic lookup
    final textTheme = _getDynamicTextTheme(fontString) ?? GoogleFonts.interTextTheme();

    return ThemeData(
      colorScheme: colorScheme,
      textTheme: textTheme,
      useMaterial3: true,
      appBarTheme: AppBarTheme(
        backgroundColor: colorScheme.primary,
        foregroundColor: colorScheme.onPrimary,
      ),
    );
  }

  static Color _hexToColor(String hexString) {
    var hex = hexString.replaceAll('#', '');
    if (hex.length == 6) {
      hex = 'FF$hex'; // Add opacity if missing
    }
    return Color(int.parse(hex, radix: 16));
  }

  static TextTheme? _getDynamicTextTheme(String? fontName) {
    if (fontName == null || fontName.isEmpty) return null;
    try {
      return GoogleFonts.getTextTheme(fontName);
    } catch (e) {
      return null;
    }
  }
}
