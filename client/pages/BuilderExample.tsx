// Example page showing Builder.io components in action
import React from 'react';
import { BuilderDataProvider } from '../components/builder/BuilderDataProvider';
import { ExpertsList, UserBookingsList, AnalyticsDashboard } from '../components/builder/BuilderDataDisplay';
import { ExpertApplicationForm, BookingRequestForm, FeedbackForm } from '../components/builder/BuilderForms';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';

export default function BuilderExample() {
  return (
    <BuilderDataProvider>
      <div className="container mx-auto py-8 space-y-8">
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold">Builder.io + Supabase Integration</h1>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
            This page demonstrates how Builder.io components can be used to create data-driven pages 
            with full CRUD operations connected to your Supabase database.
          </p>
          
          <div className="flex flex-wrap justify-center gap-2">
            <Badge variant="outline">Visual Data Binding</Badge>
            <Badge variant="outline">Auto-Generated Forms</Badge>
            <Badge variant="outline">Real-time Updates</Badge>
            <Badge variant="outline">User Authentication</Badge>
            <Badge variant="outline">CRUD Operations</Badge>
          </div>
        </div>

        <Tabs defaultValue="data-display" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="data-display">Data Display</TabsTrigger>
            <TabsTrigger value="forms">Forms</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="setup">Setup Guide</TabsTrigger>
          </TabsList>

          <TabsContent value="data-display" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Experts Directory</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Dynamically displays approved experts from Supabase with filtering and sorting
                  </p>
                </CardHeader>
                <CardContent>
                  <ExpertsList />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>User Bookings</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Shows user-specific bookings with real-time status updates
                  </p>
                </CardHeader>
                <CardContent>
                  <UserBookingsList />
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="forms" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Expert Application</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Auto-generated form with validation for expert applications
                  </p>
                </CardHeader>
                <CardContent>
                  <ExpertApplicationForm />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Booking Request</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Dynamic form that creates new booking records
                  </p>
                </CardHeader>
                <CardContent>
                  <BookingRequestForm />
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Feedback Form</CardTitle>
                <p className="text-sm text-muted-foreground">
                  User feedback form with rating system
                </p>
              </CardHeader>
              <CardContent>
                <FeedbackForm />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Platform Analytics</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Real-time analytics dashboard powered by Supabase data
                </p>
              </CardHeader>
              <CardContent>
                <AnalyticsDashboard />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="setup" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Builder.io Integration Setup</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Follow these steps to set up Builder.io with your Supabase database
                </p>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="border-l-4 border-primary pl-4">
                    <h3 className="font-semibold">Step 1: Connect Builder.io CMS</h3>
                    <p className="text-sm text-muted-foreground">
                      Click the button below to connect to Builder.io CMS and enable visual data binding
                    </p>
                    <Button className="mt-2">Connect to Builder.io CMS</Button>
                  </div>

                  <div className="border-l-4 border-muted pl-4">
                    <h3 className="font-semibold">Step 2: Import Data Models</h3>
                    <p className="text-sm text-muted-foreground">
                      Your Supabase table schemas will be automatically imported as Builder.io models:
                    </p>
                    <ul className="text-sm mt-2 space-y-1">
                      <li>• <strong>Users</strong> - User accounts and profiles</li>
                      <li>• <strong>Experts</strong> - Expert profiles and information</li>
                      <li>• <strong>Bookings</strong> - Booking requests and confirmations</li>
                      <li>• <strong>Messages</strong> - Communication between users</li>
                      <li>• <strong>Feedbacks</strong> - Reviews and ratings</li>
                      <li>• <strong>Analytics</strong> - Platform usage data</li>
                    </ul>
                  </div>

                  <div className="border-l-4 border-muted pl-4">
                    <h3 className="font-semibold">Step 3: Configure Data Sources</h3>
                    <p className="text-sm text-muted-foreground">
                      Builder.io will automatically configure API endpoints for data fetching:
                    </p>
                    <ul className="text-sm mt-2 space-y-1 font-mono bg-muted p-2 rounded">
                      <li>/api/builder/query - Generic query endpoint</li>
                      <li>/api/builder/experts - Expert filtering</li>
                      <li>/api/builder/bookings/:userId - User bookings</li>
                      <li>/api/builder/messages/:bookingId - Booking messages</li>
                      <li>/api/builder/feedbacks/:expertId - Expert reviews</li>
                    </ul>
                  </div>

                  <div className="border-l-4 border-muted pl-4">
                    <h3 className="font-semibold">Step 4: Set Up CRUD Actions</h3>
                    <p className="text-sm text-muted-foreground">
                      Pre-configured actions for common operations:
                    </p>
                    <ul className="text-sm mt-2 space-y-1">
                      <li>• Create Expert Application</li>
                      <li>• Create Booking Request</li>
                      <li>• Submit Feedback</li>
                      <li>• Send Message</li>
                      <li>• Update Booking Status</li>
                      <li>• Update Expert Status</li>
                    </ul>
                  </div>

                  <div className="border-l-4 border-green-500 pl-4">
                    <h3 className="font-semibold">Step 5: Start Building!</h3>
                    <p className="text-sm text-muted-foreground">
                      Once connected, you can:
                    </p>
                    <ul className="text-sm mt-2 space-y-1">
                      <li>• Drag and drop data-bound components</li>
                      <li>• Create dynamic pages with live data</li>
                      <li>• Build forms that automatically save to Supabase</li>
                      <li>• Set up user-specific content filtering</li>
                      <li>• Configure real-time updates</li>
                    </ul>
                  </div>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h4 className="font-semibold text-blue-900">Available Components</h4>
                  <div className="grid grid-cols-2 gap-2 mt-2 text-sm">
                    <div>
                      <strong>Data Display:</strong>
                      <ul className="ml-4 list-disc">
                        <li>ExpertsList</li>
                        <li>UserBookingsList</li>
                        <li>ExpertBookingsList</li>
                        <li>BookingMessagesList</li>
                        <li>ExpertFeedbacksList</li>
                        <li>AnalyticsDashboard</li>
                      </ul>
                    </div>
                    <div>
                      <strong>Forms:</strong>
                      <ul className="ml-4 list-disc">
                        <li>ExpertApplicationForm</li>
                        <li>BookingRequestForm</li>
                        <li>FeedbackForm</li>
                        <li>MessageForm</li>
                        <li>BuilderForm (Generic)</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </BuilderDataProvider>
  );
}
