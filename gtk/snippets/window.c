#include <gtk/gtk.h>

// Builds the window.
static void activate(GtkApplication *app, gpointer user_data)
{
    (void) user_data;
    GtkWidget *window = gtk_application_window_new(app);
    gtk_window_set_title(GTK_WINDOW(window), "My window");
    gtk_window_set_default_size(GTK_WINDOW(window), 400, 200);
    gtk_window_present(GTK_WINDOW(window));                    // show it
}

int main(int argc, char **argv)
{
    GtkApplication *app = gtk_application_new("org.example.demo",
                                              G_APPLICATION_DEFAULT_FLAGS);
    g_signal_connect(app, "activate", G_CALLBACK(activate), NULL);
    // Runs until the window closes.
    int status = g_application_run(G_APPLICATION(app), argc, argv);
    g_object_unref(app);
    return status;
}
// cc main.c $(pkg-config --cflags --libs gtk4)
