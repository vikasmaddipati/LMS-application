const fs = require('fs');
const path = require('path');

const schemaPath = path.join(__dirname, 'prisma', 'schema.prisma');
let schema = fs.readFileSync(schemaPath, 'utf8');

// Replace standard id fields missing VarChar(36)
schema = schema.replace(/id\s+String\s+@id\s+@default\(uuid\(\)\)(?!.*@db\.VarChar\(36\))/g, 'id String @id @default(uuid()) @db.VarChar(36)');

// Function to add @db.VarChar(36) to foreign keys ending in 'Id' or 'id'
const lines = schema.split('\n');
const fixedLines = lines.map(line => {
  // Match fields like: tenantId String
  // Or: studentId String @unique
  // Don't match if it already has @db.VarChar
  const fieldRegex = /^(\s+)([a-zA-Z]+[iI]d)\s+String(\s+.*)?$/;
  const match = line.match(fieldRegex);
  
  if (match && !line.includes('@db.VarChar')) {
    const spaces = match[1];
    const fieldName = match[2];
    let rest = match[3] || '';
    return `${spaces}${fieldName} String${rest} @db.VarChar(36)`;
  }
  return line;
});

// Let's also fix CMSPage slug which might be missing @db.VarChar(191) if it's String @unique without VarChar
const finalLines = fixedLines.map(line => {
  if (line.includes('slug') && line.includes('String') && line.includes('@unique') && !line.includes('@db.VarChar')) {
    return line.replace('@unique', '@unique @db.VarChar(191)');
  }
  if (line.includes('phoneNumber') && line.includes('String') && line.includes('@unique') && !line.includes('@db.VarChar')) {
    return line.replace('@unique', '@unique @db.VarChar(191)');
  }
  return line;
});

fs.writeFileSync(schemaPath, finalLines.join('\n'));
console.log('Schema fixed successfully');
