
// Follow Deno's ES modules approach
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.38.0';
import { S3Client } from 'https://esm.sh/@aws-sdk/client-s3@3.490.0';
import { ListObjectsV2Command, DeleteObjectCommand } from 'https://esm.sh/@aws-sdk/client-s3@3.490.0';
import { getSignedUrl } from 'https://esm.sh/@aws-sdk/s3-request-presigner@3.490.0';
import { PutObjectCommand } from 'https://esm.sh/@aws-sdk/client-s3@3.490.0';
import { v4 as uuidv4 } from 'https://esm.sh/uuid@9.0.0';

// Enhanced CORS headers - To fix connection issues
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-amz-*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS, PUT, DELETE, HEAD',
  'Access-Control-Allow-Credentials': 'true',
  'Access-Control-Max-Age': '86400',
  'Content-Type': 'application/json',
};

// Custom credential provider function to avoid file system access
const getCredentials = () => {
  return {
    accessKeyId: Deno.env.get('AWS_ACCESS_KEY_ID') || '',
    secretAccessKey: Deno.env.get('AWS_SECRET_ACCESS_KEY') || '',
  };
};

// Initialize AWS S3 client with explicit credentials
const s3Client = new S3Client({
  region: Deno.env.get('AWS_REGION') || 'us-east-1',
  credentials: getCredentials(),
});

// Get the S3 bucket name from environment variable
const BUCKET_NAME = Deno.env.get('S3_BUCKET_NAME') || 'cloudlock-files';

// Log initialization for debugging
console.log(`S3 Operations function initialized with region: ${Deno.env.get('AWS_REGION')}, bucket: ${BUCKET_NAME}`);
console.log(`AWS credentials available: ${!!Deno.env.get('AWS_ACCESS_KEY_ID') && !!Deno.env.get('AWS_SECRET_ACCESS_KEY')}`);

// The main server handler
serve(async (req) => {
  console.log(`Received ${req.method} request from origin: ${req.headers.get('origin') || 'unknown'}`);
  
  // Always respond to OPTIONS with 204 + CORS headers for preflight requests
  if (req.method === 'OPTIONS') {
    console.log('Handling OPTIONS preflight request');
    return new Response(null, {
      status: 204,
      headers: corsHeaders
    });
  }

  try {
    // Get the request body
    let requestData;
    try {
      requestData = await req.json();
      console.log(`Request operation: ${requestData.operation}, userId: ${requestData.userId}`);
    } catch (e) {
      console.error('Error parsing request JSON:', e);
      return new Response(
        JSON.stringify({ error: 'Invalid JSON in request body' }),
        { status: 400, headers: corsHeaders }
      );
    }
    
    const { operation, userId } = requestData;

    // Validate required parameters
    if (!operation || !userId) {
      return new Response(
        JSON.stringify({ error: 'Missing required parameters' }),
        { status: 400, headers: corsHeaders }
      );
    }

    // Handle different operations
    let response;
    switch (operation) {
      case 'list':
        response = await listFiles(userId);
        break;
      
      case 'getUploadUrl':
        response = await getUploadUrl(requestData);
        break;
      
      case 'delete':
        response = await deleteFile(requestData);
        break;
      
      default:
        return new Response(
          JSON.stringify({ error: 'Invalid operation' }),
          { status: 400, headers: corsHeaders }
        );
    }
    
    // Ensure CORS headers are added to the response
    return new Response(
      JSON.stringify(response.data), 
      { 
        status: response.status || 200, 
        headers: corsHeaders
      }
    );
    
  } catch (error) {
    console.error('Error processing request:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error', details: error.message }),
      { status: 500, headers: corsHeaders }
    );
  }
});

// List files for a specific user
async function listFiles(userId) {
  try {
    console.log(`Listing files for user ${userId} in bucket ${BUCKET_NAME}`);
    
    // Create the command to list objects in the bucket for this user's prefix
    const command = new ListObjectsV2Command({
      Bucket: BUCKET_NAME,
      Prefix: `${userId}/`,
      MaxKeys: 100,
    });

    // Execute the command
    const response = await s3Client.send(command);
    console.log(`Found ${response.Contents?.length || 0} files for user ${userId}`);

    // Transform the response to match the expected format
    const files = response.Contents?.map(item => {
      const fileName = item.Key?.split('/').pop() || '';
      return {
        name: fileName,
        id: item.ETag?.replace(/"/g, '') || fileName,
        created_at: item.LastModified?.toISOString(),
        updated_at: item.LastModified?.toISOString(),
        last_accessed_at: item.LastModified?.toISOString(),
        size: item.Size || 0,
        mimetype: getMimeType(fileName),
      };
    }).filter(item => item.name) || [];

    return {
      data: { files },
      status: 200
    };
  } catch (error) {
    console.error('Error listing files:', error);
    return {
      data: { error: 'Failed to list files', details: error.message },
      status: 500
    };
  }
}

// Get a presigned URL for uploading a file
async function getUploadUrl(requestData) {
  const { userId, fileName, contentType } = requestData;
  
  if (!fileName) {
    return {
      data: { error: 'File name is required' },
      status: 400
    };
  }

  try {
    console.log(`Generating upload URL for user ${userId}, file ${fileName}`);
    
    // Create a unique key for the file
    const key = `${userId}/${fileName}`;
    
    // Create the command for putting an object
    const command = new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
      ContentType: contentType,
    });

    // Generate a presigned URL that expires in 10 minutes
    const uploadUrl = await getSignedUrl(s3Client, command, { expiresIn: 600 });
    console.log(`Generated upload URL for ${key}`);

    return {
      data: { uploadUrl, key },
      status: 200
    };
  } catch (error) {
    console.error('Error generating upload URL:', error);
    return {
      data: { error: 'Failed to generate upload URL', details: error.message },
      status: 500
    };
  }
}

// Delete a file from S3
async function deleteFile(requestData) {
  const { userId, fileName } = requestData;
  
  if (!fileName) {
    return {
      data: { error: 'File name is required' },
      status: 400
    };
  }

  try {
    // Create the key by combining userId and fileName
    const key = `${userId}/${fileName}`;
    console.log(`Deleting file ${key} from bucket ${BUCKET_NAME}`);
    
    // Create the command for deleting an object
    const command = new DeleteObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
    });

    // Execute the command
    const deleteResponse = await s3Client.send(command);
    console.log(`Successfully deleted file ${key}. Response:`, deleteResponse);

    return {
      data: { success: true, message: 'File deleted successfully' },
      status: 200
    };
  } catch (error) {
    console.error('Error deleting file:', error);
    return {
      data: { error: 'Failed to delete file', details: error.message },
      status: 500
    };
  }
}

// Helper function to guess MIME type from file name
function getMimeType(fileName) {
  const extension = fileName.split('.').pop()?.toLowerCase() || '';
  
  const mimeTypes = {
    pdf: 'application/pdf',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    png: 'image/png',
    gif: 'image/gif',
    doc: 'application/msword',
    docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    xls: 'application/vnd.ms-excel',
    xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    ppt: 'application/vnd.ms-powerpoint',
    pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    txt: 'text/plain',
    csv: 'text/csv',
    html: 'text/html',
    htm: 'text/html',
    json: 'application/json',
    xml: 'application/xml',
    zip: 'application/zip',
    mp3: 'audio/mpeg',
    mp4: 'video/mp4',
    avi: 'video/x-msvideo',
    mov: 'video/quicktime',
  };

  return mimeTypes[extension] || 'application/octet-stream';
}
