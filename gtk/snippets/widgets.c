#include <gtk/gtk.h>

static void activate(GtkApplication *app, gpointer user_data)
{
    (void) user_data;
    GtkWidget *window = gtk_application_window_new(app);

    // A window holds one thing, so that thing is a box: 8 pixels between each.
    GtkWidget *column = gtk_box_new(GTK_ORIENTATION_VERTICAL, 8);
    gtk_widget_set_margin_start(column, 16);
    gtk_box_append(GTK_BOX(column), gtk_label_new("Are you sure?"));

    // And a box can go in a box.
    GtkWidget *row = gtk_box_new(GTK_ORIENTATION_HORIZONTAL, 8);
    gtk_box_append(GTK_BOX(row), gtk_button_new_with_label("Yes"));
    gtk_box_append(GTK_BOX(row), gtk_button_new_with_label("No"));
    gtk_box_append(GTK_BOX(column), row);

    gtk_window_set_child(GTK_WINDOW(window), column);
    gtk_window_present(GTK_WINDOW(window));
}

int main(int argc, char **argv)
{
    GtkApplication *app = gtk_application_new("org.example.demo",
                                              G_APPLICATION_DEFAULT_FLAGS);
    g_signal_connect(app, "activate", G_CALLBACK(activate), NULL);
    int status = g_application_run(G_APPLICATION(app), argc, argv);
    g_object_unref(app);
    return status;
}
