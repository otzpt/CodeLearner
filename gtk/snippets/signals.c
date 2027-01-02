#include <gtk/gtk.h>

static void on_click(GtkButton *button, gpointer user_data)
{
    static int count = 0;                 // static: kept between clicks
    (void) button;
    count++;
    char *text = g_strdup_printf("%d clicks", count);  // like printf, to text
    gtk_label_set_text(GTK_LABEL(user_data), text);    // the label from below
    g_free(text);                                      // the label has a copy
}

static void activate(GtkApplication *app, gpointer user_data)
{
    (void) user_data;
    GtkWidget *window = gtk_application_window_new(app);
    GtkWidget *box = gtk_box_new(GTK_ORIENTATION_VERTICAL, 8);
    GtkWidget *label = gtk_label_new("0 clicks");
    GtkWidget *button = gtk_button_new_with_label("Click me");

    // who, what happens, your function, what it gets as user_data
    g_signal_connect(button, "clicked", G_CALLBACK(on_click), label);

    gtk_box_append(GTK_BOX(box), label);
    gtk_box_append(GTK_BOX(box), button);
    gtk_window_set_child(GTK_WINDOW(window), box);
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
