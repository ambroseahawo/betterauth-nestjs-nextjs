import { NextRequest, NextResponse } from 'next/server';

const API_URL = process.env.API_URL || 'http://localhost:8000';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ all: string[] }> }
) {
  const { all } = await params;
  return proxyRequest(request, all || []);
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ all: string[] }> }
) {
  const { all } = await params;
  return proxyRequest(request, all || []);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ all: string[] }> }
) {
  const { all } = await params;
  return proxyRequest(request, all || []);
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ all: string[] }> }
) {
  const { all } = await params;
  return proxyRequest(request, all || []);
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ all: string[] }> }
) {
  const { all } = await params;
  return proxyRequest(request, all || []);
}

async function proxyRequest(request: NextRequest, pathSegments: string[]) {
  // Handle edge case where pathSegments might be empty or undefined
  const path = pathSegments && pathSegments.length > 0 ? pathSegments.join('/') : '';
  const url = new URL(`/api/auth/${path}`, API_URL);
  
  // Copy query parameters
  request.nextUrl.searchParams.forEach((value, key) => {
    url.searchParams.append(key, value);
  });

  // Get request body if present
  let body: BodyInit | undefined;
  const contentType = request.headers.get('content-type');
  
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    try {
      if (contentType?.includes('application/json')) {
        const json = await request.json();
        body = JSON.stringify(json);
      } else if (contentType?.includes('application/x-www-form-urlencoded')) {
        body = await request.text();
      } else if (contentType?.includes('multipart/form-data')) {
        body = await request.formData();
      } else {
        body = await request.text();
      }
    } catch (error) {
      // If body parsing fails, continue without body
      console.warn('Failed to parse request body:', error);
    }
  }

  try {
    // Prepare headers for the backend request
    const headers: HeadersInit = new Headers();
    
    // Copy relevant headers, excluding ones that shouldn't be forwarded
    request.headers.forEach((value, key) => {
      const lowerKey = key.toLowerCase();
      if (
        lowerKey !== 'host' &&
        lowerKey !== 'connection' &&
        lowerKey !== 'content-length'
      ) {
        headers.set(key, value);
      }
    });

    const response = await fetch(url.toString(), {
      method: request.method,
      headers,
      body,
    });

    // Get response body
    const responseBody = await response.text();
    
    // Create new response with the proxied response
    const nextResponse = new NextResponse(responseBody, {
      status: response.status,
      statusText: response.statusText,
    });

    // Copy response headers
    response.headers.forEach((value, key) => {
      // Skip headers that shouldn't be forwarded
      const lowerKey = key.toLowerCase();
      if (
        lowerKey !== 'content-encoding' &&
        lowerKey !== 'transfer-encoding' &&
        lowerKey !== 'connection' &&
        lowerKey !== 'content-length'
      ) {
        nextResponse.headers.set(key, value);
      }
    });

    return nextResponse;
  } catch (error) {
    console.error('Proxy error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    
    // Check if it's a connection error
    if (errorMessage.includes('ECONNREFUSED') || errorMessage.includes('fetch failed')) {
      return NextResponse.json(
        { 
          error: 'Failed to connect to backend server',
          message: `Make sure the backend server is running on ${API_URL}`
        },
        { status: 502 }
      );
    }
    
    return NextResponse.json(
      { error: 'Proxy request failed', message: errorMessage },
      { status: 502 }
    );
  }
}

