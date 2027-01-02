#include <gtk/gtk.h>

typedef struct { GtkWidget *entry, *label; } Form;
static Form form;            // static: still there when the click comes

static void on_double(GtkButton *button, gpointer user_data)
{
    (void) button;
    Form *f = user_data;
    const char *typed = gtk_editable_get_text(GTK_EDITABLE(f->entry));
    char *end;
    long n = strtol(typed, &end, 10);
    if (end == typed || *end != '\0') {            // not a whole number
        gtk_label_set_text(GTK_LABEL(f->label), "A number, please.");
        return;
    }
    char *text = g_strdup_printf("%ld", n * 2);
    gtk_label_set_text(GTK_LABEL(f->label), text);
    g_free(text);
}

static void activate(GtkApplication *app, gpointer user_data)
{
    (void) user_data;
    GtkWidget *window = gtk_application_window_new(app);
    GtkWidget *box = gtk_box_new(GTK_ORIENTATION_VERTICAL, 8);
    GtkWidget *button = gtk_button_new_with_label("Double it");
    form.entry = gtk_entry_new();
    form.label = gtk_label_new("");
    g_signal_connect(button, "clicked", G_CALLBACK(on_double), &form);

    gtk_box_append(GTK_BOX(box), form.entry);
    gtk_box_append(GTK_BOX(box), button);
    gtk_box_append(GTK_BOX(box), form.label);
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
