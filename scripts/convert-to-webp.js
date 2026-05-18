const sharp = require('sharp');
const fs = require('fs');
const path = require('path');
const glob = require('glob');

const QUALITY = 100; // WebP quality setting

async function convertToWebP(inputPath, outputPath) {
  try {
    // Convert to WebP
    await sharp(inputPath)
      .webp({ quality: QUALITY })
      .toFile(outputPath);

    // Verify the WebP file exists and has content
    const webpStats = await fs.promises.stat(outputPath);
    if (webpStats.size > 0) {
      // Delete the original PNG file
      await fs.promises.unlink(inputPath);
      console.log(`âœ“ Converted ${inputPath} to ${outputPath} and removed original PNG`);
    } else {
      console.error(`Error: WebP file ${outputPath} is empty`);
    }
  } catch (error) {
    console.error(`Error processing ${inputPath}:`, error);
  }
}

async function processDirectory(directory) {
  try {
    const pngFiles = glob.sync(`${directory}/**/*.png`);
    console.log(`Found ${pngFiles.length} PNG files in ${directory}`);

    for (const pngFile of pngFiles) {
      const webpFile = pngFile.replace('.png', '.webp');
      await convertToWebP(pngFile, webpFile);
    }
  } catch (error) {
    console.error(`Error processing directory ${directory}:`, error);
  }
}

// Directories to process
const directories = [
  'src/assets/images',
  'src/assets/icons',
  'src/assets/cl-icons',
  'src/assets/tc-icons',
  'src/assets/sc-icons',
  'src/mena/assets/images',
  'android'
];

// Process each directory
(async () => {
  let totalPngsBefore = 0;

  // Count total PNGs before conversion
  directories.forEach(dir => {
    totalPngsBefore += glob.sync(`${dir}/**/*.png`).length;
  });

  console.log(`Starting conversion of ${totalPngsBefore} PNG files to WebP...`);

  for (const directory of directories) {
    console.log(`\nProcessing directory: ${directory}`);
    await processDirectory(directory);
  }

  // Count remaining PNGs after conversion
  const remainingPngs = directories.reduce((total, dir) => {
    return total + glob.sync(`${dir}/**/*.png`).length;
  }, 0);

  console.log('\nConversion complete!');
  console.log(`PNG files before: ${totalPngsBefore}`);
  console.log(`PNG files remaining: ${remainingPngs}`);
  console.log(`PNG files converted and removed: ${totalPngsBefore - remainingPngs}`);
})(); 